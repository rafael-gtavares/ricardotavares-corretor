import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { CHART, axisProps } from "./chartTheme";
import { ChartTooltip } from "./ChartTooltip";
import { formatMonthKey } from "../../../helpers/formatters";

// Cadastros por mês, empilhados por finalidade (2 séries, legenda presente).
export function TimelineChart({ data }) {
  return (
    <ResponsiveContainer width="100%" height={260}>
      <BarChart data={data} margin={{ top: 8, right: 4, bottom: 0, left: -20 }} barCategoryGap="28%">
        <CartesianGrid vertical={false} stroke={CHART.grid} />
        <XAxis dataKey="month" tickFormatter={formatMonthKey} {...axisProps} interval="preserveStartEnd" minTickGap={8} />
        <YAxis allowDecimals={false} {...axisProps} />
        <Tooltip content={<ChartTooltip labelFormatter={formatMonthKey} />} cursor={{ fill: "rgb(15 23 42 / 0.04)" }} />
        <Legend iconType="square" iconSize={10} wrapperStyle={{ fontSize: 12, color: CHART.text, paddingTop: 8 }} />
        {/* stroke na cor da superfície = espaço de 2px entre os segmentos empilhados */}
        <Bar dataKey="venda" name="Venda" stackId="a" fill={CHART.series1} stroke={CHART.surface} strokeWidth={2} maxBarSize={28} />
        <Bar dataKey="aluguel" name="Aluguel" stackId="a" fill={CHART.series2} stroke={CHART.surface} strokeWidth={2} radius={[4, 4, 0, 0]} maxBarSize={28} />
      </BarChart>
    </ResponsiveContainer>
  );
}
