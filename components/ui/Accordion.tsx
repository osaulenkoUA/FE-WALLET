import clsx from "clsx";
import { ChevronDown } from "lucide-react";
import type { ReactNode } from "react";

interface IProps {
	title: string;
	open: boolean;
	onToggle: () => void;
	/** Right-aligned badge (e.g. the category total). */
	right?: ReactNode;
	id?: string;
	/** Emphasise the badge (e.g. something was added today). */
	highlight?: boolean;
}

/** Collapsible-section header: a white card with a rotating chevron. */
export function AccordionHeader({
	title,
	open,
	onToggle,
	right,
	id,
	highlight,
}: IProps) {
	return (
		<button
			type="button"
			id={id}
			aria-expanded={open}
			onClick={onToggle}
			className={clsx(
				"flex w-full items-center gap-3 rounded-2xl border px-4 py-3 text-left",
				"shadow-sm transition-all duration-200 active:scale-[0.99]",
				open
					? "border-indigo-200 bg-indigo-50 shadow-md"
					: "border-gray-200 bg-white hover:border-indigo-200 hover:shadow-md",
			)}
		>
			<span
				className={clsx(
					"flex h-8 w-8 shrink-0 items-center justify-center rounded-full transition-colors duration-200",
					open ? "bg-indigo-600 text-white" : "bg-indigo-50 text-indigo-600",
				)}
			>
				<ChevronDown
					size={18}
					className={clsx(
						"transition-transform duration-200",
						open && "rotate-180",
					)}
				/>
			</span>
			<span className="flex-1 truncate text-base font-semibold text-gray-900">
				{title}
			</span>
			{right !== undefined && (
				<span
					className={clsx(
						"shrink-0 rounded-full px-3 py-1 text-sm font-semibold tabular-nums",
						highlight
							? "bg-rose-100 text-rose-700"
							: "bg-gray-100 text-gray-700",
					)}
				>
					{right}
				</span>
			)}
		</button>
	);
}

/** Expanded content area under an AccordionHeader. */
export function AccordionPanel({ children }: { children: ReactNode }) {
	return (
		<div className="mt-2 rounded-2xl border border-gray-100 bg-white p-3 shadow-sm">
			{children}
		</div>
	);
}

export const selectClass =
	"w-full appearance-none rounded-xl border border-gray-200 bg-white bg-[length:16px] bg-[right_0.75rem_center] bg-no-repeat py-2.5 pl-3 pr-9 text-sm font-medium text-gray-900 shadow-sm transition focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200 " +
	"bg-[url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%236b7280' stroke-width='2.5' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E\")]";
