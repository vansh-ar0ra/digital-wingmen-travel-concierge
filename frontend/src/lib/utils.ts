import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

/**
 * Combines class names with Tailwind merge support.
 * Essential for overwriting styles in reusable components.
 */
export function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs));
}
