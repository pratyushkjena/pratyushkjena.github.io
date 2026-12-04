import type { DotPlotData } from '../lib/charts';
import { finfuseResults } from './finfuse-results';

/** The drawn charts by name. An entry shows one with `charts: [{ id: <name>, ... }]` in its frontmatter. */
export const charts = {
  'finfuse-results': finfuseResults,
} satisfies Record<string, DotPlotData>;

export type ChartId = keyof typeof charts;
export const chartIds = Object.keys(charts) as [ChartId, ...ChartId[]];
