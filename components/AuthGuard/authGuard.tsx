"use client";

import { useRouter } from "next/router";
import { type ReactNode, useEffect, useState } from "react";
import useAuthStore from "../../stores/auth.store";
import {
	getAccessToken,
	getRefreshToken,
	isTokenExpired,
	redirectToLogin,
	refreshSession,
	setTokens,
} from "../helpers/session";

/**
 * Tokens arrive after the Google login redirect, in the URL fragment
 * (#token=…&refresh=…). The legacy `?token=` query form is still accepted.
 * Returns true if tokens were found and stored.
 */
const consumeTokensFromUrl = (): boolean => {
	const url = new URL(window.location.href);
	const fragment = new URLSearchParams(url.hash.replace(/^#/, ""));
	const access = fragment.get("token") ?? url.searchParams.get("token");
	if (!access) return false;

	setTokens(access, fragment.get("refresh"));

	// Remove tokens from the address bar and history entry.
	url.hash = "";
	url.searchParams.delete("token");
	window.history.replaceState(null, "", url.pathname + url.search);
	return true;
};

export function AuthGuard({ children }: { children: ReactNode }) {
	const router = useRouter();
	const [isAuthorized, setIsAuthorized] = useState(false);
	const { getUserProfile } = useAuthStore();

	// biome-ignore lint/correctness/useExhaustiveDependencies: must run once when the router becomes ready; store actions are stable
	useEffect(() => {
		if (!router.isReady) return;

		const checkAuth = async () => {
			consumeTokensFromUrl();

			if (!getAccessToken() && !getRefreshToken()) {
				await router.push("/login");
				return;
			}

			// Access token is short-lived: renew it before rendering if it is
			// missing/expired. Only a rejected refresh token ends the session; on a
			// network error we keep going and let requests report the problem.
			if (isTokenExpired(getAccessToken()) && getRefreshToken()) {
				const result = await refreshSession();
				if (result.status === "invalid") {
					redirectToLogin();
					return;
				}
			}

			setIsAuthorized(true);
			void getUserProfile({});
		};

		void checkAuth();
	}, [router.isReady]);

	if (!isAuthorized) {
		return null;
	}

	return <>{children}</>;
}
