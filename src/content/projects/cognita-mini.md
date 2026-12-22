---
title: Cognita-Mini
shortTitle: Cognita-Mini
slug: cognita-mini
order: 1
publicApproved: true
kind: Independent project
group: research-engineering
year: 2026
note: It began as a course mini-project.
links:
  - { label: Code, url: "https://github.com/pratyushkjena/Cognita-Mini-SLM" }
  - { label: Technical report, url: "https://github.com/pratyushkjena/Cognita-Mini-SLM/blob/main/docs/REPORT.md" }
tldr: Cognita-Mini is a 167M-parameter language model for English and Odia, with a small share of Dogri. I trained it from scratch on 2.42B tokens with its own 32k tokenizer. The weights and an instruction-tuned LoRA adapter are public.
numbers:
  - { value: 167M, label: parameters }
  - { value: 2.42B, label: training tokens }
  - { value: 32k, label: BPE vocabulary }
  - { value: "24.6", label: "validation perplexity (in-distribution, 24M held-out tokens)" }
numbersAfter: Result
nowrap: ["held-out tokens)"]
figures:
  - src: ../../assets/figures/cognita-mini/pretraining-home-light.png
    srcDark: ../../assets/figures/cognita-mini/pretraining-home-dark.png
    thumbnail: true
    alt: "Line chart of Cognita-Mini’s pre-training loss after the first 0.8 billion tokens. Training and validation loss fall from about 3.8 to 3.2, with a brief spike at the start of epoch 2; the final validation loss, 3.20, is annotated as perplexity 24.6."
    caption: "Pre-training loss after the first 0.8B tokens. The final validation loss is 3.20, a perplexity of 24.6."
  - src: ../../assets/figures/cognita-mini/corpus-light.png
    srcDark: ../../assets/figures/cognita-mini/corpus-dark.png
    after: tldr
    alt: "Two stacked bars. Training tokens, 2.42B: English 66.2%, Odia 33.4%, Dogri 0.4%. Vocabulary pieces, 32,000: English 44.0%, Odia 27.8%, Dogri in Devanagari 24.8%, digits and symbols 3.3%."
    caption: The share of each language in the 2.42B training tokens and in the 32,000 vocabulary pieces. English is 66.2% of the training tokens but 44.0% of the vocabulary pieces.
  - src: ../../assets/figures/cognita-mini/tokenizer-light.png
    srcDark: ../../assets/figures/cognita-mini/tokenizer-dark.png
    after: Approach
    alt: "Bar chart of tokens per word. Cognita-Mini tokenizer against the stock Qwen3 tokenizer: English 1.46 and 1.37, Odia 1.49 and 12.81, Dogri 1.31 and 4.89."
    caption: Tokens per word for the Cognita-Mini tokenizer (32k) and the stock Qwen3 tokenizer. Lower is better. On Odia the stock tokenizer needs 8.6× as many tokens. On Dogri it needs 3.7× as many.
  - src: ../../assets/figures/cognita-mini/pretraining-light.png
    srcDark: ../../assets/figures/cognita-mini/pretraining-dark.png
    after: Result
    alt: "Two line charts of pre-training loss against tokens processed, for the whole run and after the first 0.8B tokens. Training and validation loss fall from about 10 to 3.2. The final validation loss is 3.20, perplexity 24.6."
    caption: Training and validation loss during pre-training, for the whole run and after the first 0.8B tokens. The final validation loss is 3.20, a perplexity of 24.6.
---

## Approach

The model is a decoder with 167M parameters. I trained it from random initialisation on 2.42B tokens. The tokenizer is a 32k SentencePiece BPE model. Pre-training ran on two H100 GPUs. A rank-16 LoRA adapter adds instruction following.

## Result

The validation perplexity is 24.6 on 24M held-out tokens. The held-out tokens are in-distribution. Every reported number regenerates from the result files in the repository.
