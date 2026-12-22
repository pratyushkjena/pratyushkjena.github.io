---
title: OWL-ViT with Registers
shortTitle: OWL-ViT with Registers
slug: owl-vit-registers
order: 3
publicApproved: true
kind: Course project
group: research-engineering
course: Computer Vision
year: 2025
collaborators: [Akshat Shah]
links:
  - { label: Code, url: "https://github.com/pratyushkjena/Owl-Vits-with-Registers" }
tldr: We add register tokens to an open-vocabulary object detector. The code extends OWL-ViT and OWLv2 in Hugging Face Transformers. It includes an LVIS fine-tuning pipeline and attention-map tools.
figures:
  - src: ../../assets/figures/owl-vit-registers/architecture-light.svg
    srcDark: ../../assets/figures/owl-vit-registers/architecture-dark.svg
    after: Approach
    thumbnail: true
    alt: "Diagram. The encoder input is a CLS token, N image patch tokens and four register tokens. All tokens pass through the ViT image encoder. At the encoder output the register tokens are sliced off. The CLS and patch tokens go to the detection heads, which also take the output of the text encoder."
    caption: Register tokens are appended to the image tokens. They pass through the ViT encoder. The model removes them before the detection heads.
---

## Problem

OWL-ViT and OWLv2 make each patch token predict a box and a class. The quality of each patch token matters directly. Darcet et al. (2023) show that large ViTs use background patches for global computation. This leaves high-norm artifact tokens in the feature map. Their remedy is a small set of learnable tokens called registers. This project tests whether registers can be added to a pretrained open-vocabulary detector.

## Approach

We append the register tokens after the patch tokens in the vision tower. The registers have no position embedding. They take part in each attention layer. The model removes them before the detection heads, so each head still sees one token per patch. With zero registers, the code builds the stock model. Four registers on a ViT-B backbone add 3,072 parameters.

## Training

Hugging Face supplies no training loss for OWL-ViT. We wrote a DETR-style loss with Hungarian matching. The loss has a focal term, an L1 term and a GIoU term. Training runs on LVIS with Accelerate on multiple GPUs.

## Limits

This is a research prototype. The repository lists the open issues. In the OWLv2 detection wrapper, a naming error makes the forward pass skip the registers. The training script passes box targets in pixels to a loss that expects normalised boxes. The project reports no mAP.
