---
title: "Patram-Bench: A Multi-task, Multi-domain and Multi-lingual Benchmark for Indian Document Image Understanding"
shortTitle: Patram-Bench
slug: patram-bench
order: 1
publicApproved: true
authors:
  - { name: Anirudh Srinivasan, equalContribution: true }
  - { name: Pratyush Jena, isOwner: true, equalContribution: true }
  - { name: Arya Topale }
  - { name: Venkata Kesav Venna }
  - { name: Ravi Kiran Sarvadevabhatla }
venue: ICDAR 2026
venueName: International Conference on Document Analysis and Recognition (ICDAR 2026)
year: 2026
role: [Equal contribution, Corresponding author]
theme: Text in difficult images
nowrap: ["A Multi-task,", "Multi-domain", "Multi-lingual"]
links:
  - { label: Paper, url: "https://doi.org/10.1007/978-3-032-36033-5_37" }
  - { label: Project, url: "https://patrambench.github.io/" }
  - { label: Code, url: "https://github.com/patrambench/patrambench" }
numbers:
  - { value: "52,607", label: documents }
  - { value: "23", label: languages }
  - { value: "13", label: domains }
  - { value: "52", label: tasks }
numbersAfter: Benchmark
tldr: Patram-Bench tests how well vision-language models read and reason over Indian documents. It contains 52,607 documents in 23 languages and 13 domains, with 52 tasks. The paper evaluates 29 vision-language models and finds that multilingual models are still anchored to English.
about: Patram-Bench tests vision-language models on Indian documents. It contains 52,607 documents in 23 languages. The 52 tasks cover perception and reasoning. The paper evaluates 29 vision-language models.
contribution: "Anirudh Srinivasan and I contributed equally to this paper, and I am the corresponding author. I co-developed the benchmark. I benchmarked 29 vision-language models on its 52,607 documents, 23 languages and 52 tasks."
figures:
  - src: ../../assets/figures/patram-bench/data-taxonomy.jpg
    after: tldr
    narrow: true
    thumbnail: true
    alt: "A wheel diagram with the Patram Bench logo in the centre. The inner ring shows 13 document domains, for example Government and Policy, Education, Healthcare and Scene Text. The outer ring shows the document classes of each domain, for example circulars, exam papers, medical reports and street signs."
    caption: Document domains and classes in Patram-Bench. The inner ring shows the 13 domains. The outer ring shows the document classes of each domain.
    credit: { text: "Figure from the Patram-Bench project page", license: CC BY-SA 4.0, url: "https://creativecommons.org/licenses/by-sa/4.0/" }
  - src: ../../assets/figures/patram-bench/patram-syn.jpg
    after: Synthetic data
    alt: "Flow diagram of a pipeline in five stages. Stage 1 selects a persona and a topic from generated Indic personas. Stage 2 retrieves sources such as government portals, regional news media and public reports. Stage 3 pools the data and generates data and code with chart, table, HTML document and diagram pipelines. Stage 4a translates the text and renders the documents. Stage 4b generates instruction pairs and translates the questions and answers. Stage 5 is human verification, shown with a chart and a question and answer in Hindi."
    caption: "The stages of the synthetic data pipeline. Stage 1, select persona and topic. Stage 2, source-aware Indic retrieval. Stage 3, pool and generate data and code. Stage 4a, translate text and render. Stage 4b, generate instruction pairs and translate both question and answer. Stage 5, human verification."
    credit: { text: "Figure from the Patram-Bench project page", license: CC BY-SA 4.0, url: "https://creativecommons.org/licenses/by-sa/4.0/" }
---

## Benchmark

Patram-Bench contains 52,607 documents in 23 languages. The documents span 13 domains and 71 document classes.

## Tasks

The 52 tasks cover perception and reasoning. The perception tasks are OCR, document parsing, key information extraction and layout detection. The reasoning tasks are document question answering with abstractive, multi-hop and ambiguous questions. Separate settings test cross-lingual, transliterated and code-mixed questions. The benchmark has more than 2.4M question-answer annotations.

## Synthetic data

Patram-Syn generates synthetic multilingual charts, tables and diagrams for the benchmark.

## Metrics

The paper proposes two metrics. The first is the Document Understanding Cross-Lingual Index (DUCLI). The second is the Script Robustness Score (SRS).

## Finding

The paper evaluates 29 vision-language models. The results show that multilingual models are still anchored to English.
