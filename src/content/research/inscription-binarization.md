---
title: "Unveiling Text in Challenging Stone Inscriptions: A Character-Context-Aware Patching Strategy for Binarization"
shortTitle: Stone inscription binarization
slug: inscription-binarization
order: 3
publicApproved: true
authors:
  - { name: Pratyush Jena, isOwner: true }
  - { name: Amal Joseph }
  - { name: Arnav Sharma }
  - { name: Ravi Kiran Sarvadevabhatla }
venue: ICVGIP 2025
venueName: Indian Conference on Computer Vision, Graphics and Image Processing (ICVGIP 2025)
presentation: Oral
year: 2025
role: [First author]
award: Runner-up, Best Oral Paper Award
theme: Text in difficult images
nowrap: ["A Character-Context-Aware", "Runner-up,"]
links:
  - { label: Paper, url: "https://doi.org/10.1145/3774521.3774539" }
  - { label: arXiv, url: "https://arxiv.org/abs/2601.03609" }
  - { label: Project, url: "https://ihdia.iiit.ac.in/shilalekhya-binarization/" }
  - { label: Code, url: "https://github.com/ihdia/shilalekhya-binarization" }
tldr: We size each training patch from the characters in the inscription image. An Attention U-Net trained with these patches binarizes badly worn stone inscriptions. The model generalizes zero-shot to scripts that are absent from training.
about: Fixed-size patches fail on stone inscriptions because the character size changes from one image to the next. We set the patch size from the estimated character height. With the same Attention U-Net, the F-measure on the test set is 66.03 with our patching and 59.68 with DocEnTr patching. The model trains on one Indic script. Zero-shot on other scripts, the F-measure is 39.68 against 15.84. The paper was a runner-up for the Best Oral Paper Award.
contribution: "I am the first author, and I led this work. I led the development of the character-context-aware patching strategy. This strategy sets the size of each training patch from the characters in the image. I presented the paper as an oral talk at ICVGIP 2025."
figures:
  - src: ../../assets/figures/inscription-binarization/patches.png
    srcNarrow: ../../assets/figures/inscription-binarization/patches-stacked.png
    after: tldr
    alt: Image patches cut from two stone inscriptions by three patching methods, labelled (a) Ours, (b) DocEnTr and (c) LineTR.
    caption: "Patches cut from two inscriptions by three methods. (a) Our character-context-aware patching. (b) DocEnTr. (c) LineTR."
    credit: { text: "Adapted from Jena et al., ICVGIP 2025", license: CC BY 4.0, url: "https://creativecommons.org/licenses/by/4.0/" }
  - src: ../../assets/figures/inscription-binarization/pipeline-stacked.png
    after: Approach
    alt: "Diagram in two stages. Stage 1, Initial Prediction: inference with candidate patch sizes m of 256, 384, 512 and 768 pixels gives four binary maps, and their maximum gives a preliminary binary map. Stage 2, Context-Aware Refinement: character-context-aware patching gives the optimal patch size M, and a second inference gives the refined prediction."
    caption: The two-stage inference pipeline. In the initial prediction, the model predicts binary maps with four candidate patch sizes, from 256 to 768 pixels. The maximum of these maps is the preliminary binary map. In the context-aware refinement, character-context-aware patching gives the optimal patch size M. A second inference gives the refined prediction.
    credit: { text: "Adapted from Jena et al., ICVGIP 2025", license: CC BY 4.0, url: "https://creativecommons.org/licenses/by/4.0/" }
  - src: ../../assets/figures/inscription-binarization/results.png
    srcNarrow: ../../assets/figures/inscription-binarization/results-stacked.png
    after: Result
    alt: "Two crops of stone inscriptions, each shown as seven panels: the inscription, the ground truth, our result, and the results of NAF-DPM, FCN, Otsu and Sauvola."
    caption: Binarization results for two inscription crops. The columns are the inscription, the ground truth, our result, NAF-DPM, FCN, Otsu and Sauvola.
    credit: { text: "Adapted from Jena et al., ICVGIP 2025", license: CC BY 4.0, url: "https://creativecommons.org/licenses/by/4.0/" }
  - src: ../../assets/figures/inscription-binarization/zero-shot.png
    after: Result
    thumbnail: true
    alt: "Four photographs of inscriptions. In each one, the predicted binary map is drawn in green over the letters."
    caption: Zero-shot results on Indic and Byzantine-era Medieval Greek inscriptions. The predicted binary maps are overlaid on the inscriptions.
    credit: { text: "Figure from Jena et al., ICVGIP 2025", license: CC BY 4.0, url: "https://creativecommons.org/licenses/by/4.0/" }
  - src: ../../assets/figures/inscription-binarization/award-ceremony.jpg
    after: Award
    kind: photo
    alt: Three people stand on a stage and hold a certificate. The screen behind them shows the Oral Paper Runner-Up Award certificate with the paper title and the author names.
    caption: 'The award ceremony at ICVGIP 2025. The screen shows the certificate. The subtitle on the certificate is "A Spatially-Adaptive Patching Strategy for Binarization". The subtitle of the published paper is "A Character-Context-Aware Patching Strategy for Binarization".'
---

## Problem

Binarization is a common first step for text extraction from historical artifacts. Stone inscriptions make this step difficult. The contrast between the etched characters and the stone is poor. The surface degrades unevenly, and the text density changes across the image. Most methods cut the image into patches of a fixed size. On inscriptions, a fixed patch can miss whole characters or contain mostly background.

## Approach

We compute the mean character height of each inscription from its connected components. The patch size follows this height. Each patch then holds sufficient context to separate the characters from the stone texture and from non-text carvings. We train an Attention U-Net on these patches. At test time the pipeline has two stages. The first stage makes a coarse prediction at several scales. The second stage refines the prediction with context.

## Data

We built a dataset of 203 stone inscription images. Each image has pixel-precise annotations at the character-fragment level.

## Result

With our patching, the Attention U-Net reaches an F-measure of 66.03 on the test set. With DocEnTr patching, the same network reaches 59.68. The model trains on one Indic script. In the zero-shot setting on other scripts, the F-measure is 39.68 with our patching and 15.84 with DocEnTr patching. These values are from Table 2 of the arXiv version.

## Award

The paper was a runner-up for the Best Oral Paper Award at ICVGIP 2025. The conference took place at IIT Mandi from 17 to 20 December 2025.
