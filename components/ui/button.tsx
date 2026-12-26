import Link from "next/link";
import type { ComponentProps } from "react";

type ButtonStyleProps = {
  variant?: "primary" | "secondary";
  size?: "sm" | "md";
};

const BASE =
  "inline-flex shrink-0 items-center justify-center rounded-full font-medium transition disabled:cursor-wait disabled:opacity-60";

const VARIANT = {
  primary: "bg-foreground text-background hover:opacity-85",
  secondary: "border border-border text-foreground hover:bg-subtle",
} as const;

const SIZE = {
  sm: "h-9 px-4 text-sm",
  md: "h-11 px-6",
} as const;

function buttonClassName({ variant = "primary", size = "md" }: ButtonStyleProps, extra = "") {
  return `${BASE} ${VARIANT[variant]} ${SIZE[size]} ${extra}`.trim();
}

export function Button({
  variant,
  size,
  className,
  type = "button",
  ...props
}: ComponentProps<"button"> & ButtonStyleProps) {
  return (
    <button type={type} className={buttonClassName({ variant, size }, className)} {...props} />
  );
}

export function ButtonLink({
  variant,
  size,
  className,
  ...props
}: ComponentProps<typeof Link> & ButtonStyleProps) {
  return <Link className={buttonClassName({ variant, size }, className)} {...props} />;
}
