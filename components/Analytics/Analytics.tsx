import { useEffect, useMemo, useState } from "react";
import { useFinancesStore } from "../../stores";
import { getYearOptions } from "../helpers/years";
import { BarChart } from "./BarChart";
import { formatMoney, MONTHS_FULL } from "./chartUtils";

const ALL = "";

export const Analytics = () => {
	const { category, setCategories, yearStats, yearStatsLoading, getYearStats } =
		useFinancesStore();
	const yearOptions = getYearOptions();
	const now = new Date();
	const thisYear = now.getFullYear();
	const thisMonth = now.getMonth() + 1;

	const [categoryId, setCategoryId] = useState(ALL);
	const [year, setYear] = useState(thisYear);
	const [selectedMonth, setSelectedMonth] = useState<number | null>(thisMonth);

	// biome-ignore lint/correctness/useExhaustiveDependencies: load categories once if the add-expense tab has not done it yet
	useEffect(() => {
		if (category.length === 0) void setCategories({});
	}, []);

	// biome-ignore lint/correctness/useExhaustiveDependencies: store action is stable
	useEffect(() => {
		void getYearStats({
			year,
			categoryId: categoryId || undefined,
			config: {},
		});
	}, [year, categoryId]);

	const months = yearStats?.months ?? [];
	const selected = months.find((m) => m.month === selectedMonth) ?? null;
	const categoryName =
		category.find((c) => c.id === categoryId)?.name ?? "Всі категорії";

	const summary = useMemo(() => {
		if (!yearStats) return null;
		// Average over elapsed months of the current year, over all 12 for past years.
		const elapsed = year === thisYear ? thisMonth : 12;
		const top = yearStats.months.reduce(
			(best, m) => (m.total > best.total ? m : best),
			yearStats.months[0],
		);
		return {
			total: yearStats.total,
			average: yearStats.total / elapsed,
			top: top.total > 0 ? top : null,
		};
	}, [yearStats, year, thisYear, thisMonth]);

	return (
		<section className="p-4 pt-[24px]">
			<div className="grid grid-cols-3 gap-3 mb-4">
				<select
					aria-label="Категорія"
					value={categoryId}
					onChange={(e) => setCategoryId(e.target.value)}
					className="col-span-2 block w-full pl-3 py-2 text-base border border-gray-300 rounded-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
				>
					<option value={ALL}>Всі категорії</option>
					{category.map((c) => (
						<option key={c.id} value={c.id}>
							{c.name}
						</option>
					))}
				</select>
				<select
					aria-label="Рік"
					value={year}
					onChange={(e) => setYear(+e.target.value)}
					className="block w-full text-center py-2 text-base border border-gray-300 rounded-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
				>
					{yearOptions.map((y) => (
						<option key={y} value={y}>
							{y}
						</option>
					))}
				</select>
			</div>

			{summary && (
				<div className="grid grid-cols-3 gap-2 mb-4 text-center">
					<Stat label="Всього за рік" value={formatMoney(summary.total)} />
					<Stat
						label="Середнє за міс."
						value={formatMoney(Math.round(summary.average))}
					/>
					<Stat
						label="Найбільший місяць"
						value={summary.top ? MONTHS_FULL[summary.top.month - 1] : "—"}
					/>
				</div>
			)}

			<div
				className={
					yearStatsLoading
						? "opacity-50 transition-opacity"
						: "transition-opacity"
				}
			>
				{months.length > 0 ? (
					<BarChart
						months={months}
						selected={selectedMonth}
						onSelect={setSelectedMonth}
						label={`Витрати за ${year} рік по місяцях, ${categoryName}`}
					/>
				) : (
					<p className="text-center text-charcoal-light py-16">
						{yearStatsLoading ? "Завантаження…" : "Немає даних"}
					</p>
				)}
			</div>

			<div className="flex justify-center gap-4 text-xs mt-1 mb-3">
				<Legend color="bg-amber-500" text="Готівка" />
				<Legend color="bg-indigo-500" text="Картка" />
			</div>

			{selected && (
				<div className="rounded-xl bg-gray-light p-3 text-sm">
					<div className="font-semibold">
						{MONTHS_FULL[selected.month - 1]} {year} · {categoryName}
					</div>
					<div className="text-lg font-bold">{formatMoney(selected.total)}</div>
					<div className="text-charcoal-medium">
						Готівка {formatMoney(selected.cash)} · Картка{" "}
						{formatMoney(selected.card)}
					</div>
				</div>
			)}
		</section>
	);
};

const Stat = ({ label, value }: { label: string; value: string }) => (
	<div className="rounded-xl bg-gray-light p-2">
		<div className="text-[11px] text-charcoal-light leading-tight">{label}</div>
		<div className="text-sm font-bold break-words">{value}</div>
	</div>
);

const Legend = ({ color, text }: { color: string; text: string }) => (
	<span className="flex items-center gap-1">
		<span className={`inline-block w-3 h-3 rounded-sm ${color}`} />
		{text}
	</span>
);
