import type { KeyboardEvent } from "react";

/**
 * Props that make a non-button element (div, p…) keyboard accessible:
 * announced as a button, focusable, and activated with Enter or Space.
 * Usage: <p {...clickable(() => doSomething())}>
 */
export const clickable = (handler: () => void) => ({
	role: "button" as const,
	tabIndex: 0,
	onClick: handler,
	onKeyDown: (e: KeyboardEvent) => {
		if (e.key === "Enter" || e.key === " ") {
			e.preventDefault();
			handler();
		}
	},
});
