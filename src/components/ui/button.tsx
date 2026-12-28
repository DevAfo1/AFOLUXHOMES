import { forwardRef, type ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/utils";
type Props = ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "default"|"outline"|"ghost"; size?: "default"|"sm"|"lg" };
export const Button = forwardRef<HTMLButtonElement, Props>(({ className, variant="default", size="default", ...p }, ref) => (
  <button ref={ref} {...p} className={cn(
    "inline-flex items-center justify-center whitespace-nowrap rounded-full text-sm font-semibold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 disabled:pointer-events-none disabled:opacity-50",
    variant==="outline" && "border border-[#3a3428] bg-transparent text-[#e9e2d0] hover:border-amber-400 hover:text-amber-300",
    variant==="ghost" && "text-[#e9e2d0] hover:bg-white/5",
    variant==="default" && "bg-gradient-to-r from-amber-500 to-amber-300 text-black shadow-[0_8px_30px_rgba(217,164,65,.35)] hover:brightness-110",
    size==="sm" && "h-9 px-4", size==="default" && "h-10 px-5", size==="lg" && "h-12 px-7 text-base", className)} />
));
Button.displayName = "Button";
export { Button as button };
