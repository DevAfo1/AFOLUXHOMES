import { forwardRef, type InputHTMLAttributes } from "react";
import { cn } from "@/lib/utils";
export const Input = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement>>(({ className, ...p }, ref) => (
  <input ref={ref} {...p} className={cn("h-11 w-full rounded-xl border border-[#3a3428] bg-[#121110] px-3.5 text-sm text-[#f3ead3] placeholder:text-[#7a7260] outline-none focus:border-amber-400 focus:ring-2 focus:ring-amber-400/30", className)} />
));
Input.displayName = "Input";
