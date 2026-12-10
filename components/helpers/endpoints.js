const BASE_URL = "https://homewallet.vercel.app";

// Single backend: nest_auth_home_wallet (auth + finances). Base URL includes the /api prefix.
export const API_URL = "https://nest-auth-six.vercel.app/api";
// export const API_URL = "http://localhost:3005/api";

// Legacy Mongo-era backend, used only by the "Архів" tab (components/analyze/Analyze.tsx).
export const getOperationdByMonth = `${BASE_URL}/finances/getOperationdByMonth`;
export const updateItem = `${BASE_URL}/finances/updateFields`;

export const urlSupabase = {
	OAuthGoogle: `${API_URL}/auth/google`,
	checkAuth: `${API_URL}/auth/check`,
	refresh: `${API_URL}/auth/refresh`,
	logout: `${API_URL}/auth/logout`,
	userProfile: `${API_URL}/auth/user-profile`,
};
export const urlSupabaseFinances = {
	addTransaction: `${API_URL}/finances`,
	updateTransaction: `${API_URL}/finances-update`,
	addCategories: `${API_URL}/categories`,
	getCategories: `${API_URL}/categories`,
	getFinances: `${API_URL}/get-finances`,
	yearStats: `${API_URL}/finances/year-stats`,
	getFinanceGroup: `${API_URL}/finances/groups`,
	addFinanceGroup: `${API_URL}/finances/group-add`,
	joinFinanceGroup: `${API_URL}/finances/group-join`,
	activateFinanceGroup: `${API_URL}/finances/activate-group`,
};
