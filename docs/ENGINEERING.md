# Engineering notes

## Verification contract

`web/app.js` exports `verifyEvidence`. For the selected claim it constructs a source object using a fixed, sorted field list, serializes it with JSON, and recomputes SHA-256 using Web Crypto. It independently checks source-revision identity, item identity and the quotation at its recorded offset. The displayed result passes only when all three checks pass.

Offsets are Unicode code points, using `Array.from`, rather than UTF-16 string indices. A cross-language fixture exercises emoji and accented text so a stored quotation cannot shift merely because JavaScript counts surrogate pairs differently.

This format is a contract for these authored fixtures, not a universal cross-language canonical JSON standard. External ingest would require schema/version validation, input size bounds, error states and an agreed canonicalization contract.

## Rendering and asynchronous work

Fixture text uses `textContent`, text nodes and a `mark` element. It is not inserted as HTML. A monotonically increasing render token discards stale asynchronous hash results when the visitor changes the selected claim. The browser test injects an HTML-looking source string and confirms it remains text while the altered snapshot is held.

The viewer loads only a fixed same-origin fixture URL. It has no arbitrary URL fetcher, upload handler, provider proxy or visitor-supplied data endpoint. Audio paths are authored fixture values. The RSS builder escapes XML text and enclosure URLs and releases its temporary object URL.

## Trust boundary

The fixture and checker are delivered by the same site. A hash detects a mismatch against the supplied record; it cannot authenticate the publisher or protect against a site operator changing both data and hash. Correct offsets do not establish factual accuracy or semantic support. Source attribution and fiction labels remain visible.

The offline fixture evaluation table is not dynamically rerun by the browser and is not evidence about all possible generated content. Fresh browser checks are limited to the selected snapshot, source identity and exact quotation.

## Deployment and privacy

Only `web/` is served. `vercel.json` restricts scripts, styles, media and connections to the same origin, blocks objects/embedding, disables camera/microphone/geolocation and sets nosniff/referrer headers. No environment variables are required. Do not add provider keys to this viewer or expose the private backend as an unbounded endpoint.

No application cookies, analytics, local storage or account system are implemented. The hosting provider receives normal static asset requests; the browser may cache assets according to hosting defaults. Browser audio is illustrative synthetic speech, not a real speaker recording.

## Validation and next work

The six Chromium checks cover two viewport projects and three behavioral cases each. They include actual playback, profile changes, wrong quotations, archived/current selection, parseable RSS/enclosure retrieval, changed snapshots, safe text rendering and Unicode offsets. No external request occurred during the tested local interaction.

Useful extensions are browser-engine/device acceptance, a versioned fixture schema and explicit per-claim error handling for a future untrusted-import feature. None is required to inspect the fixed public examples. The private pipeline and its implementation details are outside this repository.
