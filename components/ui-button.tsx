import type { ButtonHTMLAttributes, ReactNode } from "react";

type ButtonVariant = "primary" | "secondary" | "danger";

type UiButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant;
  children: ReactNode;
};

const VARIANT_CLASS: Record<ButtonVariant, string> = {
  primary: "btn btn-primary",
  secondary: "btn btn-secondary",
  danger: "btn btn-danger",
};

export function UiButton({
  variant = "primary",
  className = "",
  children,
  type = "button",
  ...props
}: UiButtonProps) {
  return (
    <button type={type} className={`${VARIANT_CLASS[variant]} ${className}`} {...props}>
      {children}
    </button>
  );
}
