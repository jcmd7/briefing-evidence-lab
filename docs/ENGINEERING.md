# Engineering notes

## Personalization and audio assembly

`web/selection.js` filters the six fictional stories by interests and sources, then ranks chapters in a stable topic round-robin with the selected lead first. Quick chooses at most two stories, standard at most four. Empty matches do not silently restore excluded content.

`web/podcast.js` verifies MP3 byte count and SHA-256 before decoding selected chapters in one 24 kHz AudioContext. It joins actual mono samples into a PCM WAV, derives chapter timestamps from decoded durations, and installs one player/download URL. Superseded URLs are revoked and assembly cannot overlap. The Assemble button starts disabled until the catalog is ready. During assembly it uses aria-disabled with a guarded handler so keyboard focus stays intact, and the form exposes aria-busy. Completion focuses and scrolls to the ready player when the visitor has not moved focus elsewhere. Existing role=status provides a polite live region; the near-button hint also shows loading and completion. Changed preferences are marked until the visitor assembles again. An assembly error leaves the previous playable episode available. The downloadable WAV is not a publicly hosted subscription feed. See [narration provenance](NARRATION.md).

## Evidence and safe rendering

`web/evidence.js` exports `verifyEvidence`. It constructs a source object using a fixed, sorted field list, serializes it with JSON and recomputes SHA-256 with Web Crypto. Source-revision identity, item identity and the exact quotation at its recorded offset are independently checked. All must match for a passing result in **Inspect sources**.

Offsets are Unicode code points (`Array.from`), rather than UTF-16 string indices. A cross-language regression fixture exercises emoji and accented text. This authored fixture format is not a universal canonical JSON standard; external ingest would need schema/version validation, size bounds and an agreed canonicalization contract.

Transcript and source text use `textContent`, not HTML. The browser regression test injects an HTML-looking source string into the actual podcast catalog and confirms it remains text while its changed snapshot is held. The page loads a fixed same-origin catalog and authored audio paths. There is no arbitrary URL fetcher, upload handler or provider proxy.

## Verification regression fixtures

The separate evidence page and its legacy UI, audio and RSS export have been removed. Old `/evidence-lab` and `/evidence-lab.html` links redirect to the podcast. Verification remains available in the product's source inspector and executable regression cases.

`tests/fixtures/evidence-profiles.json` retains fictional archived/current source records. `web/evaluation.js` executes eight deterministic cases per fixture profile, shared by Node tests and `npm run check:fixtures`. These checks reject invented quotations, changed snapshots, unknown/ambiguous claims, obsolete numeric tokens and current narration based on archived evidence. Attribution accepts only an exact supported byline match; a name mention stays unknown. The removed page's audio assets are not needed by these tests. The fixture command separately checks all eight current narration files and six podcast source snapshots.

Numeric membership is not semantic support: a sentence reversing `18 of 20` to `20 of 18` can pass the token check, and a test preserves that counterexample. These synthetic cases do not measure model quality or factual accuracy.

## Trust, deployment and privacy

The site delivers both the fixtures and checker. A hash detects mismatch against the supplied record; it does not authenticate a publisher or protect against an operator changing both data and hash. Matching offsets do not establish factual truth or semantic entailment. Fiction labels remain visible.

Only `web/` is served. The CSP restricts scripts, styles and connections to this origin, permits blob audio, blocks embedding/objects, disables camera/microphone/geolocation, and adds nosniff/referrer headers. No environment variables, account system, application cookies, analytics or persistent preference storage are required. The hosting provider receives normal asset requests. Do not expose private feeds, provider keys or the private generation backend.

Node tests cover deterministic selection, source exclusions, empty matches, PCM encoding, malformed evidence, duplicate claims, corrupted fixtures and semantic boundaries. Chromium acceptance covers desktop/mobile playback and chapter seeking, preference changes, WAV export, audio tampering, source-safe rendering and Unicode offsets. Additional browser-engine/device coverage and a versioned fixture schema would be useful before accepting arbitrary imported content.
