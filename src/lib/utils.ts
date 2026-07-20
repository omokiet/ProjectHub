import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function transitionView(cb: () => void) {
  if (document.startViewTransition) {
    document.startViewTransition(cb);
  } else {
    cb();
  }
}

export function parseSqliteDate(dateStr: string): Date {
  if (!dateStr.endsWith("Z") && !dateStr.includes("T")) {
    const parts = dateStr.split(" ");
    if (parts.length === 2) {
      return new Date(`${parts[0]}T${parts[1]}Z`);
    }
  }
  return new Date(dateStr);
}
