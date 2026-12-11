import type { ButtonHTMLAttributes, AnchorHTMLAttributes, ReactNode } from "react";
import { cn } from "../../utils/cn";

type Variant = "primary" | "pink" | "light";
const variantClass: Record<Variant, string> = {
  primary: "",
  pink: "clay-btn-pink",
  light: "clay-btn-light",
};

type BtnProps = ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant; large?: boolean; children: ReactNode };
export function ClayButton({ variant = "primary", large, className, children, ...rest }: BtnProps) {
  return (
    <button className={cn("clay-btn", variantClass[variant], large && "clay-btn-lg", className)} {...rest}>
      {children}
    </button>
  );
}

type LinkProps = AnchorHTMLAttributes<HTMLAnchorElement> & { variant?: Variant; large?: boolean; children: ReactNode };
export function ClayLink({ variant = "primary", large, className, children, ...rest }: LinkProps) {
  return (
    <a className={cn("clay-btn", variantClass[variant], large && "clay-btn-lg", className)} {...rest}>
      {children}
    </a>
  );
}
