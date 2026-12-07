import { Bar, BarChart, LabelList, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { CHART, axisProps } from "./chartTheme";
import { ChartTooltip } from "./ChartTooltip";

// Barras horizontais de série única (magnitude por categoria).
// data: [{ label, count }]
export function HorizontalBarChart({ data, valueName = "Imóveis" }) {
  const height = Math.max(120, data.length * 40);
  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart data={data} layout="vertical" margin={{ top: 0, right: 36, bottom: 0, left: 0 }} barCategoryGap={8}>
        <XAxis type="number" hide allowDecimals={false} />
        <YAxis type="category" dataKey="label" width={130} {...axisProps} tick={{ ...axisProps.tick, fill: CHART.text }} />
        <Tooltip content={<ChartTooltip />} cursor={{ fill: "rgb(15 23 42 / 0.04)" }} />
        <Bar dataKey="count" name={valueName} fill={CHART.series1} radius={[0, 4, 4, 0]} maxBarSize={22}>
          <LabelList dataKey="count" position="right" fill={CHART.text} fontSize={12} fontWeight={600} />
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}
