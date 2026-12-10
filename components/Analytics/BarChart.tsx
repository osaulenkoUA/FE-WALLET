import { clickable } from "../helpers/clickable";
import {
	formatAxis,
	formatMoney,
	MONTHS_FULL,
	MONTHS_SHORT,
	niceMax,
} from "./chartUtils";

export interface IMonthStat {
	month: number; // 1..12
	total: number;
	cash: number;
	card: number;
}

interface IProps {
	months: IMonthStat[];
	selected: number | null; // month number
	onSelect: (month: number) => void;
	label: string; // accessible description of the chart
}

const W = 360;
const H = 220;
const M = { top: 12, right: 8, bottom: 26, left: 38 };
const TICKS = 4;

/** Stacked (cash + card) monthly histogram drawn as plain SVG, no chart library. */
export function BarChart({ months, selected, onSelect, label }: IProps) {
	const plotW = W - M.left - M.right;
	const plotH = H - M.top - M.bottom;
	const max = niceMax(Math.max(0, ...months.map((m) => m.total)));
	const slot = plotW / months.length;
	const barW = slot * 0.62;
	const y = (v: number) => M.top + plotH - (v / max) * plotH;

	return (
		<svg
			viewBox={`0 0 ${W} ${H}`}
			className="w-full h-auto select-none"
			role="img"
			aria-label={label}
		>
			{Array.from({ length: TICKS + 1 }, (_, i) => {
				const v = (max / TICKS) * i;
				return (
					<g key={v}>
						<line
							x1={M.left}
							x2={W - M.right}
							y1={y(v)}
							y2={y(v)}
							className={i === 0 ? "stroke-gray-400" : "stroke-gray-medium"}
							strokeWidth={1}
						/>
						<text
							x={M.left - 6}
							y={y(v)}
							textAnchor="end"
							dominantBaseline="middle"
							className="fill-charcoal-light"
							fontSize={10}
						>
							{formatAxis(v)}
						</text>
					</g>
				);
			})}

			{months.map((m, i) => {
				const x = M.left + slot * i + (slot - barW) / 2;
				const isSelected = selected === m.month;
				const cashH = (m.cash / max) * plotH;
				const cardH = (m.card / max) * plotH;
				const otherH = Math.max(0, (m.total - m.cash - m.card) / max) * plotH;
				return (
					<g
						key={m.month}
						{...clickable(() => onSelect(m.month))}
						aria-label={`${MONTHS_FULL[i]}: ${formatMoney(m.total)}`}
						className="cursor-pointer outline-none"
					>
						<title>{`${MONTHS_FULL[i]}: ${formatMoney(m.total)}`}</title>
						{/* full-height transparent hit area so tiny bars are easy to tap */}
						<rect
							x={M.left + slot * i}
							y={M.top}
							width={slot}
							height={plotH}
							fill="transparent"
						/>
						{isSelected && (
							<rect
								x={M.left + slot * i}
								y={M.top}
								width={slot}
								height={plotH}
								className="fill-amber-100"
							/>
						)}
						<rect
							x={x}
							y={y(m.cash)}
							width={barW}
							height={cashH}
							className="fill-amber-500"
						/>
						<rect
							x={x}
							y={y(m.cash + m.card)}
							width={barW}
							height={cardH}
							className="fill-indigo-500"
						/>
						{otherH > 0 && (
							<rect
								x={x}
								y={y(m.total)}
								width={barW}
								height={otherH}
								className="fill-gray-dark"
							/>
						)}
						<text
							x={M.left + slot * i + slot / 2}
							y={H - 8}
							textAnchor="middle"
							fontSize={10}
							className={
								isSelected ? "fill-amber-600 font-bold" : "fill-charcoal-light"
							}
						>
							{MONTHS_SHORT[i]}
						</text>
					</g>
				);
			})}
		</svg>
	);
}
