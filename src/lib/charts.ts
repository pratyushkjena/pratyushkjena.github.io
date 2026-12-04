/**
 * Data and geometry for the drawn charts (inline SVG). A chart's data lives in src/data/;
 * src/data/charts.ts names each chart, and an entry places it with `charts:` in its frontmatter.
 */

/** One value per row, rows in groups: a dot plot. */
export interface DotPlotData {
  /** What the values are, for the axis title and the table. */
  measure: string;
  /** The ends of the value axis. */
  domain: [number, number];
  /** The values that get a gridline and a label on the axis. */
  ticks: number[];
  /** A vertical reference line, for example chance. */
  reference?: { value: number; label: string };
  /** Decimals for the values in the table and in the label of the highest value. */
  decimals: number;
  groups: { name: string; rows: { name: string; value: number }[] }[];
}

/** Where a value sits on the axis, as a percentage of the plot width. */
export function position(data: DotPlotData, value: number): number {
  const [lo, hi] = data.domain;
  return Math.round(((value - lo) / (hi - lo)) * 10000) / 100;
}

/** The highest value; the chart marks its row. */
export function highest(data: DotPlotData): number {
  return Math.max(...data.groups.flatMap((g) => g.rows.map((r) => r.value)));
}

export function formatValue(data: DotPlotData, value: number): string {
  return value.toFixed(data.decimals);
}
