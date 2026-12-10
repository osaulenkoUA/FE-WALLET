"use client";
import type React from "react";
import { useEffect, useRef, useState } from "react";
import { type ToastOptions, toast } from "react-toastify";
import type { ICategory } from "../../pages";
import { IconCARD, IconCash } from "../assets/Icons/icon-add";
import { clickable } from "../helpers/clickable";
import { AccordionHeader, AccordionPanel } from "../ui/Accordion";
import { CategoryItem } from "./CategoryItem";
import "react-toastify/dist/ReactToastify.css";
import { useFinancesStore } from "../../stores";
import type { paymentMethod } from "../../stores/finances.store";

const inputClass =
	"w-full rounded-xl border border-gray-200 bg-white px-3 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200";

export default function AddFinance({ items }: { items: ICategory[] }) {
	const [chosenDescription, setChosenDescription] = useState("");
	const inputEl = useRef(null);
	const [description, setDescription] = useState(chosenDescription);
	const [amount, setAmount] = useState("");
	const [category, setCategory] = useState<ICategory | null>(null);

	const financesStore = useFinancesStore();
	const token = localStorage?.getItem("token") ?? "";
	const config = {
		headers: {
			Authorization: `Bearer ${token}`,
		},
	};
	const notifyOpt: ToastOptions = {
		position: "top-center",
		autoClose: 500,
		hideProgressBar: false,
		closeOnClick: true,
		pauseOnHover: true,
		draggable: true,
		progress: undefined,
		theme: "light",
	};
	const getCategories = async () => {
		try {
			financesStore.setCategories(config);
		} catch (err) {
			console.log(err);
		}
	};
	// biome-ignore lint/correctness/useExhaustiveDependencies: runs once on mount; getCategories/config are recreated every render
	useEffect(() => {
		void getCategories();
	}, []);
	useEffect(() => {
		setDescription(chosenDescription);
		// @ts-ignore
		chosenDescription && inputEl!.current!.focus();
	}, [chosenDescription]);

	const onHandleSubmit = async (payMethod: paymentMethod) => {
		try {
			const data: number | undefined = await financesStore.addFinance(
				{
					...(category?.id ? { categoryId: category?.id } : { categoryId: "" }),
					...(description
						? { description: description }
						: { description: "Інше" }),
					amount: amount ? +amount : 0,
					paymentMethod: payMethod,
				},
				config,
			);
			if (data === 201) {
				toast.success("ДОДАНО !!!", notifyOpt);
				setDescription("");
				setAmount("");
				setChosenDescription("");
			}
		} catch (err) {
			toast.error("ERROR, спробуй ще (", notifyOpt);
			console.log(err);
		}
	};

	const handleClickCategory = (cat: ICategory) => {
		setCategory(cat);
		setChosenDescription("");
		setAmount("");
	};

	const onHandleAddAmount = (e: React.ChangeEvent<HTMLInputElement>) => {
		const value = e.target.value;
		if (value === "" || !isNaN(Number(value))) {
			setAmount(value);
		}
	};
	const onHandleChangeDescrip = (e: any) => setDescription(e.target?.value);
	return (
		<div className={"p-4 pt-[42px]"}>
			<div className={"grid grid-cols-1 lg:grid-cols-3"}>
				{items.map((c) => (
					<div className={"mb-2"} key={c.id}>
						<AccordionHeader
							title={c?.name}
							open={category?.id === c?.id}
							onToggle={() =>
								category?.id === c?.id
									? setCategory(null)
									: handleClickCategory(c)
							}
						/>
						{category?.id === c?.id && (
							<AccordionPanel>
								<CategoryItem
									chosenDescription={chosenDescription}
									setChosenDescription={setChosenDescription}
									descriptions={c?.description}
								/>

								<div
									className={"relative flex gap-2 items-center mt-3 h-[40px]"}
								>
									<label className={"flex flex-col text-sm w-full"}>
										<input
											onChange={onHandleChangeDescrip}
											value={description}
											className={inputClass}
										/>
									</label>
									<label className={"flex w-[90px] flex-col text-sm"}>
										<input
											type={"number"}
											ref={inputEl}
											onChange={onHandleAddAmount}
											value={amount}
											className={inputClass}
										/>
									</label>
									{amount && (
										<div
											className={
												"bg-white absolute top-[48px] left-0 w-full flex gap-2"
											}
										>
											<button
												type="button"
												onClick={() => onHandleSubmit("cash")}
												className={
													"z-50 flex h-[56px] w-1/2 items-center justify-center gap-2 rounded-2xl bg-amber-100 font-bold text-amber-900 shadow-sm transition active:scale-95"
												}
											>
												<IconCash />
												CASH
											</button>

											<button
												type="button"
												onClick={() => onHandleSubmit("card")}
												className={
													"z-50 flex h-[56px] w-1/2 items-center justify-center gap-2 rounded-2xl bg-indigo-100 font-bold text-indigo-900 shadow-sm transition active:scale-95"
												}
											>
												<IconCARD />
												CARD
											</button>
										</div>
									)}
								</div>
							</AccordionPanel>
						)}
					</div>
				))}
			</div>
		</div>
	);
}
