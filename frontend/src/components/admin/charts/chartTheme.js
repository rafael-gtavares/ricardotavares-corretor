// Tokens dos gráficos. Paleta categórica validada (dataviz validator):
// azul/laranja passam em separação CVD e contraste na superfície clara.
export const CHART = {
  series1: "#2a78d6", // venda / série única
  series2: "#eb6834", // aluguel
  grid: "#e2e8f0",
  axis: "#64748b",
  text: "#0f172a",
  surface: "#ffffff",
};

export const axisProps = {
  tick: { fill: CHART.axis, fontSize: 12 },
  axisLine: false,
  tickLine: false,
};
