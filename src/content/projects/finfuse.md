---
title: FinFuse
shortTitle: FinFuse
slug: finfuse
order: 6
publicApproved: true
kind: Project
group: research-engineering
year: 2025
onHome: false
links:
  - { label: Code, url: "https://github.com/pratyushkjena/FinFuse" }
charts:
  - id: finfuse-results
    after: Result
    thumbnail: true
    alt: "Dot plot of the accuracy of the 20 models, in four groups, on an axis from 0.45 to 0.56 with a line at chance, 0.50. Eight models are below chance. The best model, LSTM embeddings with BERT Base text features, reaches 0.5477."
    caption: Accuracy of each model on the test set. The line marks chance, 0.50. The values are from the project README.
tldr: FinFuse tests whether news text helps to predict the daily direction of a stock price. It compares stock-only models, text-only models and fused models. All 20 models stay close to chance.
---

## Problem

The task is to predict whether a stock closes higher or lower on the next trading day. The inputs are historical stock data and financial news.

## Approach

The pipeline aligns daily stock data from Yahoo Finance with news from Alpha Vantage by ticker and date. The stock features are raw historical values or LSTM embeddings. The text features come from pretrained models such as FinBERT, RoBERTa and MiniLM. An MLP fuses the two feature sets.

## Result

The best model fuses LSTM stock embeddings with BERT Base text features. It reaches an accuracy of 0.548 and a macro F1 of 0.55. The XGBoost baseline on stock features alone reaches 0.539. All 20 models stay within 0.05 of chance, and eight are below it. Daily data probably dilutes the signal from news.
