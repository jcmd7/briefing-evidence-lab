# Personal Signal · Evidence Viewer

**[Try the live demo](https://personal-signal-demo.vercel.app/)**

A public interactive viewer over fictional briefing artifacts. Listen to two short briefings, inspect exact source quotations and snapshot hashes, compare original and corrected statements, and try a deliberately incorrect quote. The recordings and example data are generated offline; the browser runs fresh structural checks on demand.

## Scope

This repository contains only the newly written HTML/CSS/JavaScript viewer, its Web Crypto evidence checker, fictional JSON/audio examples, and browser tests. It does not distribute the generation backend, personal data, source subscriptions, credentials, operating state or original project history. Copyright is retained under the [portfolio evaluation terms](LICENSE); local evaluation is permitted and broad reuse is not granted.

## Run

```sh
python -m http.server 8080 --bind 127.0.0.1 --directory web
```

## Verify

Use the Node version in `.nvmrc`:

```sh
npm ci
npx playwright install chromium
npm run test:browser
```

Six desktop/mobile Chromium checks cover actual MP3 playback, profile selection, quote rejection, archived/current evidence, RSS XML/media delivery, altered snapshots, markup rendered as text, Unicode offsets and no external requests during the tested interaction.

All publishers, results and listener profiles in the examples are fictional. A matching checksum and exact quote establish structural traceability, not publisher authenticity, factual accuracy or semantic support. No visitor-triggered model or paid TTS requests occur. Mobile checks emulate viewport/touch; other engines and physical devices require separate acceptance.

The audio uses a local synthetic voice over authored fictional text. No real interview recording, cloned voice or third-party voice weight is bundled. The generation backend and any case study about its private implementation are outside this viewer repository.
