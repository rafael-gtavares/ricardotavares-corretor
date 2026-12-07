const TONES = {
  neutral: "bg-surface-muted text-ink-soft ring-line",
  brand: "bg-brand-light text-brand-dark ring-brand/20",
  success: "bg-emerald-50 text-success ring-success/20",
  warning: "bg-amber-50 text-warning ring-warning/20",
  danger: "bg-red-50 text-danger ring-danger/20",
  sand: "bg-sand-light text-sand ring-sand/25",
  dark: "bg-ink/85 text-white ring-transparent backdrop-blur-sm",
  light: "bg-white/95 text-ink ring-transparent",
};

export function Badge({ tone = "neutral", className = "", children }) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-sm px-2 py-0.5 text-xs font-semibold ring-1 ring-inset ${TONES[tone]} ${className}`}
    >
      {children}
    </span>
  );
}
