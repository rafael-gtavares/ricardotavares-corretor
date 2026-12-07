import { forwardRef } from "react";
import { Link } from "react-router-dom";
import { Spinner } from "./Spinner";

const VARIANTS = {
  primary: "bg-brand text-white hover:bg-brand-dark",
  dark: "bg-ink text-white hover:bg-ink/90",
  outline: "border border-line bg-white text-ink hover:border-ink/40",
  ghost: "text-ink hover:bg-surface-muted",
  danger: "bg-danger text-white hover:bg-danger/90",
  whatsapp: "bg-[#1f8f4e] text-white hover:bg-[#19773f]",
  light: "bg-white text-ink hover:bg-white/90",
};

const SIZES = {
  sm: "h-9 px-3 text-sm",
  md: "h-11 px-5 text-sm",
  lg: "h-12 px-6 text-base",
  icon: "h-10 w-10",
};

// Botão único do projeto. Vira <Link> com `to`, <a> com `href`.
export const Button = forwardRef(function Button(
  { variant = "primary", size = "md", to, href, loading = false, disabled, className = "", children, type = "button", ...props },
  ref
) {
  const classes = [
    "inline-flex select-none items-center justify-center gap-2 rounded font-semibold transition-colors duration-150",
    "disabled:cursor-not-allowed disabled:opacity-60",
    VARIANTS[variant],
    SIZES[size],
    className,
  ].join(" ");

  const content = (
    <>
      {loading && <Spinner size="sm" />}
      {children}
    </>
  );

  if (to) return <Link ref={ref} to={to} className={classes} {...props}>{content}</Link>;
  if (href) return <a ref={ref} href={href} className={classes} {...props}>{content}</a>;
  return (
    <button ref={ref} type={type} className={classes} disabled={disabled || loading} {...props}>
      {content}
    </button>
  );
});
