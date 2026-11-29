# Briefing Evidence Lab

[![Checks](https://github.com/jcmd7/briefing-evidence-lab/actions/workflows/ci.yml/badge.svg)](https://github.com/jcmd7/briefing-evidence-lab/actions/workflows/ci.yml)
**[Try the live demo](https://briefing-evidence-lab.vercel.app/)** · [Engineering notes](docs/ENGINEERING.md) · [Security review](docs/SECURITY-REVIEW.md)

An interactive evidence viewer for fictional audio briefings. Listen to a short briefing, follow a claim to its exact quotation, and compare the original source with a later correction. The public app runs fresh structural checks in your browser; audio and example artifacts are generated offline.

![A fictional briefing beside its exact source evidence](docs/screenshots/evidence-lab.png)

## Try it in a minute

1. Press play on **Product & engineering**. Open **Inspect source** on a chapter.
2. Select **Try an incorrect quote**. The browser rejects the changed quotation; restore it to pass again.
3. Compare **Inspect earlier evidence** with **Inspect corrected evidence**. The fictional document count changes from 120 to 90 while the original snapshot stays inspectable.
4. Switch to **Operations & solutions**, or download the public example RSS XML.

No account, provider key or generation wait is required. The RSS export describes this fixed public example; it does not subscribe the visitor to a private or updating feed.

## Engineering demonstrated

- **Evidence contracts:** source/item identity checks, canonical snapshot fields, SHA-256 and exact quotation offsets.
- **Revision handling:** archived and current evidence remain distinct; preserving a quotation does not endorse it.
- **Text correctness:** offsets count Unicode code points, including characters outside the basic multilingual plane.
- **Browser engineering:** audio playback, race-safe asynchronous inspector updates, accessible status messages and RSS XML escaping.
- **Verification:** actual MP3 playback, changed snapshots, incorrect quotations, source markup rendered as text, and desktop/mobile browser checks.

**Stack:** JavaScript ES modules, Web Crypto, HTML/CSS, native browser audio and Playwright. There are no runtime JavaScript packages or backend services in this public viewer.

## Architecture and decisions

```mermaid
flowchart LR
  J[Fictional JSON snapshots + claims] --> P[Profile and chapter selection]
  P --> H[Recompute selected source hash]
  P --> Q[Check source identity + exact quote offset]
  H --> V[Show structural verification result]
  Q --> V
  A[Offline-generated MP3] --> B[Native audio playback]
  P --> R[Escaped public RSS export]
```

- **Static artifacts** make the example immediately playable without exposing subscriptions, generation infrastructure or paid endpoints.
- **Full source context** makes the claim inspectable instead of presenting a confidence badge alone. The browser treats source markup as text.
- **Archived revisions** preserve historical context. The viewer does not silently replace an older claim with corrected evidence.
- **Local checks** provide reproducible traceability, not a trusted signature, factual verification or a semantic entailment model. A party controlling the data can recompute its hash.

See [engineering notes](docs/ENGINEERING.md) for the verification contract and trust boundary.

## Run locally

Python 3 serves the static directory; no environment file is needed.

```sh
python -m http.server 8080 --bind 127.0.0.1 --directory web
```

Open [localhost:8080](http://localhost:8080). Web Crypto requires HTTPS or localhost. Serve only `web/`, rather than the repository root.

## Verify

Use the Node version in `.nvmrc`:

```sh
npm ci
npx playwright install chromium
npm run test:browser
bash scripts/check-secrets.sh
npm audit
```

Six desktop/mobile Chromium checks passed locally on 2026-11-29. They cover actual MP3 playback, profile selection, quote rejection, archived/current evidence, RSS XML/media delivery, altered snapshots, markup rendered as text, Unicode offsets and no external requests during the tested interaction. Viewport/touch emulation does not replace physical-device or other-engine acceptance.

CI runs the browser suite and a pinned, checksum-verified Gitleaks scan over the complete committed tree and checked-out Git history. The secret scan is local; it uploads no source or candidate credentials. It downloads the scanner on Linux x86-64 if needed; other platforms need Gitleaks 8.30.1 installed. A clean scan or npm audit is bounded evidence, not a guarantee.

## Privacy, scope and license

Only the public viewer, fictional JSON/audio examples and tests are included. The generation backend, personal feeds, source subscriptions, credentials, operating state and original private Git history are excluded. No visitor-triggered model, paid TTS or external API calls occur. Static requests still reach the hosting provider. The viewer has no analytics or application persistence.

All publishers, results and profiles are fictional. Audio uses a local synthetic voice over authored fictional text; no interview recording, cloned voice or voice model weights are bundled. The included fixture evaluation table records offline results; it is separate from the fresh browser checks.

Implementation and documentation were developed with Codex assistance. Evaluation should focus on the inspectable code, design decisions and reproducible checks described here. This viewer makes no claim that its public source implements the private generation pipeline.

Copyright is retained under the [portfolio evaluation terms](LICENSE). Local evaluation is permitted; broad reuse is not granted. See [security guidance](SECURITY.md) before reporting a suspected issue.
