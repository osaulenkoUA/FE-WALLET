import axios, { type InternalAxiosRequestConfig } from "axios";
import { API_URL, urlSupabase } from "./endpoints";

const ACCESS_KEY = "token";
const REFRESH_KEY = "refreshToken";

export const getAccessToken = () => localStorage.getItem(ACCESS_KEY);
export const getRefreshToken = () => localStorage.getItem(REFRESH_KEY);

export const setTokens = (access: string, refresh?: string | null) => {
	localStorage.setItem(ACCESS_KEY, access);
	if (refresh) localStorage.setItem(REFRESH_KEY, refresh);
};

export const clearTokens = () => {
	localStorage.removeItem(ACCESS_KEY);
	localStorage.removeItem(REFRESH_KEY);
};

/** True if the JWT is missing, malformed, or expires within `skewSeconds`. */
export const isTokenExpired = (token: string | null, skewSeconds = 60) => {
	if (!token) return true;
	try {
		const payload = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
		const { exp } = JSON.parse(atob(payload));
		return (
			typeof exp !== "number" || exp * 1000 - skewSeconds * 1000 < Date.now()
		);
	} catch {
		return true;
	}
};

export type RefreshResult =
	| { status: "ok"; token: string }
	| { status: "invalid" } // refresh token rejected: user must log in again
	| { status: "error" }; // network / server problem: keep the session

// Plain instance without our interceptors, so a failing refresh cannot recurse.
const bareAxios = axios.create();
let inFlight: Promise<RefreshResult> | null = null;

/** Exchanges the refresh token for a new access token. Concurrent callers share one request. */
export const refreshSession = (): Promise<RefreshResult> => {
	const refresh = getRefreshToken();
	if (!refresh) return Promise.resolve({ status: "invalid" });
	if (!inFlight) {
		inFlight = bareAxios
			.post(urlSupabase.refresh, { refresh_token: refresh })
			.then(({ data }): RefreshResult => {
				setTokens(data.access_token, data.refresh_token);
				return { status: "ok", token: data.access_token };
			})
			.catch((err): RefreshResult => {
				const status = axios.isAxiosError(err)
					? err.response?.status
					: undefined;
				return status === 401 || status === 400
					? { status: "invalid" }
					: { status: "error" };
			})
			.finally(() => {
				inFlight = null;
			});
	}
	return inFlight;
};

export const redirectToLogin = () => {
	clearTokens();
	if (window.location.pathname !== "/login") window.location.assign("/login");
};

export const logout = async () => {
	const refresh = getRefreshToken();
	if (refresh) {
		try {
			await bareAxios.post(urlSupabase.logout, { refresh_token: refresh });
		} catch {
			// best effort: the token is dropped locally either way
		}
	}
	redirectToLogin();
};

type RetriableConfig = InternalAxiosRequestConfig & { _retried?: boolean };
const isApiRequest = (url?: string) => !!url && url.startsWith(API_URL);

let installed = false;

/** Adds the current access token to API calls and transparently refreshes it on 401. */
export const setupAxiosAuth = () => {
	if (installed || typeof window === "undefined") return;
	installed = true;

	axios.interceptors.request.use((config) => {
		const token = getAccessToken();
		if (token && isApiRequest(config.url)) {
			config.headers.set("Authorization", `Bearer ${token}`);
		}
		return config;
	});

	axios.interceptors.response.use(
		(response) => response,
		async (error) => {
			const original = error.config as RetriableConfig | undefined;
			if (
				error.response?.status !== 401 ||
				!original ||
				original._retried ||
				!isApiRequest(original.url)
			) {
				return Promise.reject(error);
			}
			original._retried = true;
			const result = await refreshSession();
			if (result.status === "ok") {
				original.headers.set("Authorization", `Bearer ${result.token}`);
				return axios(original);
			}
			if (result.status === "invalid") redirectToLogin();
			return Promise.reject(error);
		},
	);
};
