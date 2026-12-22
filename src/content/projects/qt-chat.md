---
title: QT-Chat
shortTitle: QT-Chat
slug: qt-chat
order: 5
publicApproved: true
kind: Side project
status: Invite only
group: side-projects
year: 2026
onHome: false
links:
  - { label: Code, url: "https://github.com/pratyushkjena/qwentucky-chat" }
  - { label: qt-code releases, url: "https://github.com/pratyushkjena/qwentucky-code-releases" }
figures:
  - src: ../../assets/figures/qt-chat/interface.png
    after: tldr
    thumbnail: true
    kind: photo
    alt: "Screenshot of the QT-Chat interface in its dark theme. A sidebar on the left has a New chat button, a search field for chats and Settings. The main area shows an empty new chat with the question How can I help? and a message box with switches for Thinking, Search and Python."
    caption: The QT-Chat interface.
tldr: QT-Chat is a self-hosted chat web app for technical research work. It connects to a model server with an OpenAI-compatible API, such as llama.cpp or vLLM. It has 12 users at my university and is invite-only.
---

## Problem

Existing AI platforms have limits for specialized technical research workflows. I built QT-Chat after I found these limits in my own work.

## Approach

QT-Chat is the web app around a model server. It does not run a model itself. It sends requests to a server with an OpenAI-compatible API, such as llama.cpp or vLLM. I built the app: accounts by invitation, streaming replies, chats stored on the server, web search, Python in the browser, usage accounting and deployment. My deployment serves a self-hosted model on one GPU.

The same platform includes qt-code (Qwentucky Code), a coding agent for the terminal. qt-code is a fork of Qwen Code. Its release packages are on GitHub.

## Status

QT-Chat has 12 users in my university community. More people have asked for access. It stays invite-only because it runs on one GPU. It is not monetized.

## Next

The next step is to test whether users will pay for it. I also want to learn whether the demand extends beyond my own network.
