import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

// 21st.dev / shadcn komponentlərinin istifadə etdiyi köməkçi funksiya
export function cn(...inputs) {
  return twMerge(clsx(inputs));
}
