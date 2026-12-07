import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";

export function SectionHeader({ eyebrow, title, description, linkTo, linkLabel = "Ver todos" }) {
  return (
    <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div className="max-w-2xl">
        {eyebrow && <p className="eyebrow">{eyebrow}</p>}
        <h2 className="mt-2 text-2xl sm:text-3xl">{title}</h2>
        {description && <p className="mt-2 text-muted">{description}</p>}
      </div>
      {linkTo && (
        <Link to={linkTo} className="inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold text-brand hover:gap-2.5 hover:text-brand-dark transition-all">
          {linkLabel} <ArrowRight size={16} />
        </Link>
      )}
    </div>
  );
}
