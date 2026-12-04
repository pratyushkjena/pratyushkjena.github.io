import type { DotPlotData } from '../lib/charts';

/**
 * FinFuse: accuracy (MDA) of every model on the test set, from the four results tables
 * of the project README (https://github.com/pratyushkjena/FinFuse). All 20 models, unrounded.
 */
export const finfuseResults: DotPlotData = {
  measure: 'Accuracy (MDA)',
  domain: [0.45, 0.56],
  ticks: [0.46, 0.48, 0.5, 0.52, 0.54, 0.56],
  reference: { value: 0.5, label: 'chance' },
  decimals: 4,
  groups: [
    {
      name: 'Stock only',
      rows: [
        { name: 'XGBoost', value: 0.5386 },
        { name: 'LSTM', value: 0.5023 },
      ],
    },
    {
      name: 'Text only',
      rows: [
        { name: 'FinBERT Sentiment', value: 0.4914 },
        { name: 'FinBERT Tone', value: 0.4963 },
        { name: 'FinBERT2', value: 0.4988 },
        { name: 'RoBERTa Sentiment', value: 0.5012 },
        { name: 'BERT Base', value: 0.4963 },
        { name: 'MiniLM-L6-v2', value: 0.511 },
      ],
    },
    {
      name: 'Raw stock + text',
      rows: [
        { name: 'FinBERT Sentiment', value: 0.4597 },
        { name: 'FinBERT Tone', value: 0.5257 },
        { name: 'FinBERT2', value: 0.4768 },
        { name: 'RoBERTa Sentiment', value: 0.4768 },
        { name: 'BERT Base', value: 0.5208 },
        { name: 'MiniLM-L6-v2', value: 0.4914 },
      ],
    },
    {
      name: 'LSTM embeddings + text',
      rows: [
        { name: 'FinBERT Sentiment', value: 0.5355 },
        { name: 'FinBERT Tone', value: 0.5061 },
        { name: 'FinBERT2', value: 0.5355 },
        { name: 'RoBERTa Sentiment', value: 0.511 },
        { name: 'BERT Base', value: 0.5477 },
        { name: 'MiniLM-L6-v2', value: 0.5012 },
      ],
    },
  ],
};
