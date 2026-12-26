import type { ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "default" | "outline";
  size?: "default" | "sm";
};

export function Button({
  className,
  variant = "default",
  size = "default",
  type = "button",
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={cn(
        "inline-flex items-center justify-center whitespace-nowrap rounded-lg font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50",
        size === "default" ? "h-10 px-4 py-2 text-sm" : "h-9 px-3 text-sm",
        variant === "default"
          ? "bg-stone-950 text-white hover:bg-stone-800"
          : "border border-stone-300 bg-transparent hover:bg-stone-100",
        className,
      )}
      {...props}
    />
  );
}
