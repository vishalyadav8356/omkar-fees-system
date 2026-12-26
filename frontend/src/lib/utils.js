import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

// Let custom Tailwind classes override a component's default styles.
export function cn(...inputs) {
    return twMerge(clsx(inputs));
}
