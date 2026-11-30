# Personal Podcast Showcase

[![Checks](https://github.com/jcmd7/briefing-evidence-lab/actions/workflows/ci.yml/badge.svg)](https://github.com/jcmd7/briefing-evidence-lab/actions/workflows/ci.yml)
**[Listen to the live demo](https://briefing-evidence-lab.vercel.app/)**

Choose interests and sources, assemble a personalized audio episode, and listen with chapters, a transcript and inspectable source notes. Change the lead topic or exclude a source to hear a different selection and order.

![A personalized episode with listening preferences and chapters](docs/screenshots/personal-podcast.png)

## Try it in a minute

1. Choose **Applied AI**, **Engineering** or **Operations**, and select your sources.
2. Select **Assemble my episode**. The ready player comes into view; press play or jump to a chapter.
3. Change **Lead with** and choose **Standard**; assemble again to compare the actual chapters.
4. Read the transcript, inspect sources, or download the assembled WAV.

The demo assembles prerecorded Kokoro narration from six fictional stories. Selection, ordering, playback and WAV export run in your browser.

## Engineering demonstrated

- Deterministic interest/source filtering and diverse topic ordering, with no hidden fallback for empty selections.
- SHA-256 checks before decoding narration; actual PCM assembly and chapter offsets from decoded audio.
- A single native player, chapter seeking, transcript and downloadable episode.
- Source revision identity, snapshot hashing and exact Unicode quotation offsets.
- Regression fixtures for source corrections, adversarial quotations and attribution checks.

**Stack:** JavaScript ES modules, Web Audio, Web Crypto, HTML/CSS, Node tests and Playwright. Runtime assets are static and same-origin; no external scripts, fonts or analytics.

## Run and verify

Use Python 3 and the Node version in `.nvmrc`:

```sh
npm ci
npm test
npm run check:fixtures
npx playwright install chromium
npm run test:browser
python -m http.server 8080 --bind 127.0.0.1 --directory web
```

Open [localhost:8080](http://localhost:8080). HTTPS or localhost is needed for Web Crypto. Tests cover selection changes, empty/source exclusions, PCM encoding, real playback and seeking, export, audio tampering and evidence checks on desktop and mobile. The narration manifest records scripts, durations, byte sizes and hashes. See [narration provenance and offline reproduction](docs/NARRATION.md).

## Decisions and scope

Prerecorded chapter assembly makes personalization fast and reproducible. Live retrieval, summarization and speech generation belong to the private backend and sit outside this public release. Source checks verify quotation and revision consistency; semantic accuracy and publisher identity require separate review.

Maintained by JD Levine, with Codex assistance on implementation, fixtures, tests and documentation.

[Engineering](docs/ENGINEERING.md) · [Decisions](docs/DECISIONS.md) · [Security](SECURITY.md) · [Dated review](docs/SECURITY-REVIEW.md) · [Portfolio evaluation terms](LICENSE)
