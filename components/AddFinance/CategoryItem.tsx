import clsx from "clsx";
import { clickable } from "../helpers/clickable";

export interface IProps {
	descriptions: string[] | undefined;
	setChosenDescription: (d: string) => void;
	chosenDescription: string;
}

export const CategoryItem = ({
	descriptions,
	setChosenDescription,
	chosenDescription,
}: IProps) => {
	return (
		<div className={"flex flex-wrap gap-2"}>
			{descriptions?.map((d) => (
				<p
					{...clickable(() => setChosenDescription(d))}
					className={clsx(
						"cursor-pointer select-none rounded-full border px-3 py-1 text-sm font-medium transition active:scale-95",
						d === chosenDescription
							? "border-indigo-600 bg-indigo-600 text-white"
							: "border-gray-200 bg-gray-50 text-gray-700 hover:border-indigo-300",
					)}
					key={d}
				>
					{d}
				</p>
			))}
		</div>
	);
};
