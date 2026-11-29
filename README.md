# Briefing Evidence Lab

[![Checks](https://github.com/jcmd7/briefing-evidence-lab/actions/workflows/ci.yml/badge.svg)](https://github.com/jcmd7/briefing-evidence-lab/actions/workflows/ci.yml)
**[Try the live demo](https://briefing-evidence-lab.vercel.app/)** · [Verification contracts](docs/ENGINEERING.md)

Follow an audio briefing back to its exact source evidence. Inspect a quotation, reject a changed quote, and compare the original source with a correction while retaining both revisions.

![A fictional briefing beside its source evidence](docs/screenshots/evidence-lab.png)

## Try it in a minute

1. Play **Product & engineering** and open **Inspect source** on a chapter.
2. Select **Try an incorrect quote**, then restore it.
3. Compare earlier and corrected evidence: the fictional count changes from 120 to 90.
4. Switch to **Operations & solutions**, or download the public example RSS XML.

Audio is generated offline. Sources, profiles and results are fictional. No account, key or visitor-triggered model/TTS call is required.

## Engineering demonstrated

- Source/item identity, SHA-256 snapshot checks, and exact Unicode quotation offsets.
- Distinct historical/current evidence and conservative attribution rules.
- Eight executable fixture cases per profile, shared between Node and the browser.
- Native audio, safe text rendering, asynchronous inspector updates and escaped RSS export.

**Stack:** JavaScript ES modules, Web Crypto, HTML/CSS, native audio and Playwright. The public app is a static viewer; the private generation backend is excluded.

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

Open [localhost:8080](http://localhost:8080). Web Crypto requires HTTPS or localhost. Fixture checks include wrong quotes, changed snapshots, unknown claims, current/archive boundaries, numeric membership and unsupported speaker attribution. Browser acceptance also verifies actual audio and RSS delivery.

## Decisions and limits

Source context and revisions are visible so users can inspect a statement rather than rely on a badge. A matching hash/quotation establishes structural traceability. Numeric membership does not establish meaning: even reversed numbers can pass that limited check. These boundaries and examples are in the [decision record](docs/DECISIONS.md).

The page's fixture table now runs the public verification code on demand; no stored pass flags determine its result. These synthetic cases do not measure model quality or factual accuracy. The site operator controls both the data and checker, so hashes are not publisher signatures.

Maintained by JD Levine. Implementation, tests and documentation were developed with Codex assistance. Private feeds, operational data and original private project history are excluded.

[Engineering notes](docs/ENGINEERING.md) · [Security guidance](SECURITY.md) · [Dated security review](docs/SECURITY-REVIEW.md) · [Portfolio evaluation terms](LICENSE)
