---
title: "EpiSAM: Character Segmentation in Challenging Stone Inscriptions"
shortTitle: EpiSAM
slug: episam
order: 2
publicApproved: true
authors:
  - { name: Arnav Sharma, equalContribution: true }
  - { name: Pratyush Jena, isOwner: true, equalContribution: true }
  - { name: Amal Joseph }
  - { name: Ravi Kiran Sarvadevabhatla }
venue: ICDAR 2026
venueName: International Conference on Document Analysis and Recognition (ICDAR 2026)
year: 2026
role: [Equal contribution]
theme: Text in difficult images
links:
  - { label: Paper, url: "https://doi.org/10.1007/978-3-032-36039-7_18" }
  - { label: arXiv, url: "https://arxiv.org/abs/2606.28859" }
  - { label: Project, url: "https://ihdia.iiit.ac.in/episam/" }
  - { label: Code, url: "https://github.com/ihdia/episam/" }
  - { label: Dataset, url: "https://ihdia.iiit.ac.in/episam/dataset.html" }
figuresNote: { text: More figures are on the project page., url: "https://ihdia.iiit.ac.in/episam/" }
figures:
  - src: ../../assets/figures/episam/architecture.jpg
    after: Approach
    thumbnail: true
    alt: "Architecture diagram of EpiSAM in five numbered steps. A binarizer turns the inscription image into a binary image. A prompt generator samples foreground points and bounding boxes from the binary image. The image encoder and the prompt encoder of SAM are frozen, and they give the image embedding and the prompt tokens. A trainable neighbour-aware decoder predicts three masks: the target character, its left neighbour and its right neighbour. Each mask is compared with its ground truth, and overlap losses connect the target mask to each neighbour mask."
    caption: "The EpiSAM architecture. A prompt generator makes point and box prompts from the binarized image. The image encoder and the prompt encoder of SAM are frozen. The neighbour-aware decoder is trained. It predicts the target character together with its left and right neighbours. Figure from the EpiSAM paper."
tldr: EpiSAM segments individual characters in eroded inscriptions. The SAM-based model predicts each character together with its left and right neighbours. We release a densely annotated character-level dataset with the model.
about: Binarization gives pixels. Epigraphic analysis needs characters. EpiSAM segments each character in an eroded inscription. The model predicts the target character together with its left and right neighbours. This context resolves ambiguous boundaries. EpiSAM reaches a per-character IoU of 66.46, against 59.99 for vanilla SAM-H. We also released dense character annotations for 148 inscription images.
contribution: "Arnav Sharma and I contributed equally to this paper. I co-developed the segmentation method. The method is based on SAM, and it predicts each character together with its left and right neighbours."
---

## Problem

Stone inscriptions are eroded, low in contrast and irregular in layout. Modern recognition systems read text end to end and give no character-level output. These systems fail when characters are eroded or fragmented. In Indic scripts, the parts of one character can be far apart, and parts of adjacent characters can be close. Spatial proximity alone does not define a character boundary.

## Approach

EpiSAM is a prompt-guided transformer built on the Segment Anything Model. For each target character, the model also predicts the left neighbour and the right neighbour. This context resolves boundary ambiguity and improves the masks.

## Data

We added dense polygon annotations for characters to an existing stone inscription dataset. The released dataset has 148 images and 13,498 characters.

## Result

EpiSAM reaches a per-character IoU of 66.46 and a Dice score of 78.68. Vanilla SAM-H reaches 59.99 and 72.68. These values are from Table 2 of the arXiv version. The paper also shows zero-shot results on Roman, Brahmi and Thai inscriptions.
