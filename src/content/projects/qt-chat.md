---
title: QT-Chat
shortTitle: QT-Chat
slug: qt-chat
order: 5
publicApproved: true
kind: Side project
status: Invite only
group: side-projects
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
tldr: QT-Chat is a chat platform for technical research work. I built the complete stack, from model inference to the chat interface. It has 12 users at my university and is invite-only.
---

## Problem

Existing AI platforms have limits for specialized technical research workflows. I built QT-Chat after I found these limits in my own work.

## Approach

QT-Chat is not a wrapper around an API. I built the complete stack. It has self-hosted model inference, an agent harness, deployment infrastructure and a conversational interface.

The same platform includes qt-code (Qwentucky Code). Its release packages are on GitHub.

## Status

QT-Chat has 12 users in my university community. More people have asked for access. It stays invite-only because it runs on one GPU. It is not monetized.

## Next

The next step is to test if users will pay for it. I also want to learn if the demand extends beyond my own network.
