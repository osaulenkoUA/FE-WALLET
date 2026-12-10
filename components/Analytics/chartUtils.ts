export const MONTHS_SHORT = [
	"Січ",
	"Лют",
	"Бер",
	"Кві",
	"Тра",
	"Чер",
	"Лип",
	"Сер",
	"Вер",
	"Жов",
	"Лис",
	"Гру",
];

export const MONTHS_FULL = [
	"Січень",
	"Лютий",
	"Березень",
	"Квітень",
	"Травень",
	"Червень",
	"Липень",
	"Серпень",
	"Вересень",
	"Жовтень",
	"Листопад",
	"Грудень",
];

const money = new Intl.NumberFormat("uk-UA", { maximumFractionDigits: 2 });
export const formatMoney = (n: number) => `${money.format(n)} ₴`;

/** Compact axis label: 1500 -> "1,5k", 2 000 000 -> "2M". */
export const formatAxis = (n: number): string => {
	if (n >= 1_000_000)
		return `${+(n / 1_000_000).toFixed(1)}M`.replace(".", ",");
	if (n >= 1_000) return `${+(n / 1_000).toFixed(1)}k`.replace(".", ",");
	return String(n);
};

/**
 * Smallest "nice" axis maximum (1, 2, 4, 8 × 10^n) that is >= value. These values
 * divide evenly by 4, so the 4 gridlines get clean labels (e.g. 8000 -> 2k, 4k, 6k).
 * Returns 1 for non-positive input.
 */
export const niceMax = (value: number): number => {
	if (!(value > 0)) return 1;
	const exp = 10 ** Math.floor(Math.log10(value));
	for (const step of [1, 2, 4, 8, 10]) {
		if (step * exp >= value) return step * exp;
	}
	return 10 * exp;
};
