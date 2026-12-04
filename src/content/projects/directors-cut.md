---
title: Director’s Cut
shortTitle: Director’s Cut
slug: directors-cut
order: 2
publicApproved: true
kind: Independent tool
group: side-projects
year: 2026
links:
  - { label: Code, url: "https://github.com/pratyushkjena/Directors-cut-claude" }
tldr: Director’s Cut is a local studio for paper-explainer videos. A coding agent builds the video scene by scene. The author reviews each scene and edits the narration.
figures:
  - src: ../../assets/figures/directors-cut/storyboard.png
    after: tldr
    alt: "Screenshot of the Director’s Cut storyboard for a fictional example paper: a timeline of six scenes with their lengths, and a table of the scenes with purpose, length, status and narration draft."
    caption: The storyboard view. It shows six scenes in paper order, with the length, status and narration draft of each scene. The example project is fictional.
  - src: ../../assets/figures/directors-cut/scene.png
    after: Approach
    thumbnail: true
    alt: "Screenshot of the Director’s Cut studio: a list of steps on the left, one scene of an explainer video in the middle, and a panel on the right for approving the scene or requesting changes."
    caption: The scene view. The author approves the scene or requests changes, and adds notes at a frame. The example project is fictional.
---

## Approach

Director’s Cut is a local web studio built with Remotion, React and Vite. A coding agent builds one scene at a time. The author approves the scene, comments on it, or edits the narration. The voice comes from text-to-speech, and faster-whisper gives the word timing.

## Checks

The tool checks each on-screen number against the paper. A double-blind audit finds identity leaks before a render.
