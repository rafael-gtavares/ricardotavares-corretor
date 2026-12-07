// Tooltip padrão: valores em tinta de texto, cor só no marcador.
export function ChartTooltip({ active, payload, label, labelFormatter }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-md border border-line bg-white px-3 py-2 text-xs shadow-raised">
      <p className="mb-1 font-semibold text-ink">{labelFormatter ? labelFormatter(label) : label}</p>
      <ul className="space-y-0.5">
        {payload.map((item) => (
          <li key={item.dataKey} className="flex items-center gap-2 text-ink-soft">
            <span className="h-2 w-2 rounded-sm" style={{ background: item.color || item.fill }} aria-hidden="true" />
            {item.name}: <span className="tabular font-semibold text-ink">{item.value}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
