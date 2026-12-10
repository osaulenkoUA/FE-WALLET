/** First year with data in the app. */
export const FIRST_YEAR = 2024;

/** Years for the year <select>: from FIRST_YEAR up to and including the current year. */
export const getYearOptions = (now: Date = new Date()): number[] => {
	const last = Math.max(now.getFullYear(), FIRST_YEAR);
	return Array.from(
		{ length: last - FIRST_YEAR + 1 },
		(_, i) => FIRST_YEAR + i,
	);
};
