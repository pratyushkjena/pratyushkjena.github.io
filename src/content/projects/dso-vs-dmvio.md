---
title: DSO vs DM-VIO
shortTitle: DSO vs DM-VIO
slug: dso-vs-dmvio
order: 4
publicApproved: true
kind: Course project
group: research-engineering
course: Mobile Robotics
year: 2024
links:
  - { label: Code, url: "https://github.com/pratyushkjena/dso-vs-dmvio-benchmark" }
tldr: I built both odometry systems from source. I wrote an evaluation toolkit and compared the systems on TUM monoVO, EuRoC and TUM-VI.
figures:
  - src: ../../assets/figures/dso-vs-dmvio/magistrale5-drift.png
    after: Result
    narrow: true
    thumbnail: true
    alt: "Two top-down trajectory plots of the TUM-VI sequence magistrale5 against motion-capture ground truth. Left, DM-VIO: the estimate returns to the start, 1.4 m off. Right, DSO: the estimate is much shorter and ends about 22 m from the start."
    caption: Top-down view of the TUM-VI sequence magistrale5, a 446 s walk that starts and ends in the motion-capture room. Each estimate is aligned to the ground truth with the first 50 s only. DM-VIO ends 1.4 m off. DSO ends 22 m off, and its scale drifts 6.7×.
---

## Approach

I built DSO and DM-VIO from source. DSO needed a patch for C++14 and OpenCV 4. I ran both systems on TUM monoVO, EuRoC and TUM-VI. I wrote the evaluation toolkit in numpy. It does time-gated association, Sim(3) alignment and lever-arm compensation between the camera and the IMU. It also measures the drift between the start and the end of a sequence.

## Result

On the TUM-VI sequence magistrale5, the path is about 440 m long. DM-VIO ends 1.41 m from the start point. DSO ends 22.35 m from the start point. The scale drift is 1.02× for DM-VIO and 6.68× for DSO.
