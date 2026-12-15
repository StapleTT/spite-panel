# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

Static HTML/CSS/JS page plus a dependency-free Node server (`server.js`) that serves the page and proxies chats to a llama.cpp `llama-server`. Chosen by the user over a visitor-configured static page.

## Users

Anonymous members of the public, reached by an open link, who want to trade insults with a deliberately toxic chatbot for fun.

## Product Purpose

A hosted chat front end for spite-9b (a Qwen3.5-9B LoRA trained to be toxic; source is [StapleTT/spite](https://github.com/StapleTT/spite), cloned at `~/Documents/spite-4b`). Success: a visitor accepts the disclaimer and is arguing with the bot within seconds, on desktop or phone.

## Capabilities and Constraints

- The operator sets the llama.cpp server address (env var); visitors never see or change it.
- Disclaimer gate before chatting: spite-9b is meant to be toxic and unpredictable, and nothing it says is meant to be taken seriously.
- 10 visitor messages per chat thread, enforced server-side; visitors can start new threads.
- Chat history sidebar stored in the visitor's browser (list, switch, delete).
- Streaming replies with a stop button.
- Per-IP rate limiting and request validation on the server (public audience).
- The model replies with one short line per turn; the GGUF carries its own chat template and sampling defaults.
- Not included (user's choice): copy/regenerate actions, sampling settings.

## Brand Commitments

- Name: spite-9b.
- Accent color #7B5CE0.
- Light and dark modes.
- Font Awesome icons.
- Very minimalistic; no filler descriptions on parts of the page that don't need them.
- Reference: the llama.cpp web UI layout.

## Product Principles

- Get to the chat fast; nothing stands between the visitor and the input except the disclaimer.
- The bot's lines are the content; chrome stays quiet.
- Limits are honest and visible (message count), never surprising.
