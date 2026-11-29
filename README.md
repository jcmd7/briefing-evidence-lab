# Personal Podcast Showcase

[![Checks](https://github.com/jcmd7/briefing-evidence-lab/actions/workflows/ci.yml/badge.svg)](https://github.com/jcmd7/briefing-evidence-lab/actions/workflows/ci.yml)
**[Listen to the live demo](https://briefing-evidence-lab.vercel.app/)** · [Inspect the evidence lab](https://briefing-evidence-lab.vercel.app/evidence-lab.html)

Choose interests and sources, assemble a personalized audio episode, and listen with chapters, a transcript and inspectable source notes. Change the lead topic or exclude a source to hear a different selection and order.

![A personalized episode with listening preferences and chapters](docs/screenshots/personal-podcast.png)

## Try it in a minute

1. Choose **Applied AI**, **Engineering** or **Operations**, and select your sources.
2. Select **Assemble my episode**, then press play or jump to a chapter.
3. Change **Lead with** and choose **Standard**; assemble again to compare the actual chapters.
4. Read the transcript, inspect sources, or download the assembled WAV.

The six stories and three publications are fictional. Narration is prerecorded with a stock Kokoro voice. Selection, ordering, audio assembly and export run locally; no account, API key, live model call or paid generation is required. This public showcase demonstrates the listening and personalization experience; the private podcast generation backend is excluded.

## Engineering demonstrated

- Deterministic interest/source filtering and diverse topic ordering, with no hidden fallback for empty selections.
- SHA-256 checks before decoding narration; actual PCM assembly and chapter offsets from decoded audio.
- A single native player, chapter seeking, transcript and downloadable episode.
- Source revision identity, snapshot hashing and exact Unicode quotation offsets.
- A separate evidence lab with corrections, adversarial quote checks and executable fixture evaluation.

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

Prerecorded chapter assembly makes audible personalization inspectable without exposing private feeds or funding unrestricted generation. It does not demonstrate live retrieval, summarization, narration inference or a dynamically hosted podcast subscription. A matching quotation/hash establishes internal fixture traceability, not factual truth or publisher authenticity. Numeric membership is not semantic evaluation.

Maintained by JD Levine. Implementation, fictional fixtures, tests and documentation were developed with Codex assistance. Private source, original private history and operating data are excluded.

[Engineering](docs/ENGINEERING.md) · [Decisions](docs/DECISIONS.md) · [Security](SECURITY.md) · [Dated review](docs/SECURITY-REVIEW.md) · [Portfolio evaluation terms](LICENSE)
