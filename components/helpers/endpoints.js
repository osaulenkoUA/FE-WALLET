const BASE_URL = "https://homewallet.vercel.app";

// Single backend: nest_auth_home_wallet (auth + finances). Base URL includes the /api prefix.
const BASE_URL_API = "https://nest-auth-six.vercel.app/api";
// const BASE_URL_API = "http://localhost:3005/api";

// Legacy Mongo-era backend, used only by the "Архів" tab (components/analyze/Analyze.tsx).
export const getOperationdByMonth = `${BASE_URL}/finances/getOperationdByMonth`;
export const updateItem = `${BASE_URL}/finances/updateFields`;

export const urlSupabase = {
	OAuthGoogle: `${BASE_URL_API}/auth/google`,
	checkAuth: `${BASE_URL_API}/auth/check`,
	userProfile: `${BASE_URL_API}/auth/user-profile`,
};
export const urlSupabaseFinances = {
	addTransaction: `${BASE_URL_API}/finances`,
	updateTransaction: `${BASE_URL_API}/finances-update`,
	addCategories: `${BASE_URL_API}/categories`,
	getCategories: `${BASE_URL_API}/categories`,
	getFinances: `${BASE_URL_API}/get-finances`,
	getFinanceGroup: `${BASE_URL_API}/finances/groups`,
	addFinanceGroup: `${BASE_URL_API}/finances/group-add`,
	joinFinanceGroup: `${BASE_URL_API}/finances/group-join`,
	activateFinanceGroup: `${BASE_URL_API}/finances/activate-group`,
};
