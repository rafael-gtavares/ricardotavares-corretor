import { Star } from "lucide-react";
import { useAsync } from "../../hooks/useAsync";
import { testimonialApi } from "../../api/testimonialApi";
import { SectionHeader } from "./SectionHeader";

// Exibida somente quando há depoimentos publicados pelo painel.
export function TestimonialsSection() {
  const { data } = useAsync(testimonialApi.listPublished, []);
  if (!data?.length) return null;

  return (
    <section className="section bg-surface-muted">
      <div className="container">
        <SectionHeader eyebrow="Depoimentos" title="O que dizem os clientes" />
        <ul className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {data.slice(0, 6).map((t) => (
            <li key={t._id}>
              <figure className="flex h-full flex-col rounded-lg border border-line bg-white p-6">
                <div className="flex gap-0.5 text-sand" aria-label={`${t.rating} de 5 estrelas`}>
                  {Array.from({ length: t.rating }, (_, i) => <Star key={i} size={15} fill="currentColor" strokeWidth={0} />)}
                </div>
                <blockquote className="mt-4 flex-1 leading-relaxed text-ink-soft">“{t.text}”</blockquote>
                <figcaption className="mt-5 text-sm font-semibold text-ink">{t.author}</figcaption>
              </figure>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
