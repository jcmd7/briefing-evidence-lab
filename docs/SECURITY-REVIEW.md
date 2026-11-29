# Security review — Briefing Evidence Lab viewer

Reviewed on 2026-11-29. Application baseline: `a72173ad89ae75abd0a930871c800c7e75b42959`. Documentation, copy corrections and the reproducible CI scanner were added after the baseline review; the final committed files/history are scanned again before release.

## Result

Gitleaks 8.30.1 found no secret matches in the prepared fresh Git history or committed tree. The live HTML, JavaScript and fictional JSON were also scanned without secret matches. npm audit reported zero known vulnerabilities in the lockfile on this date. The live site returned 404 for `/.env`, `/.git/config` and `/source.zip`. Its CSP restricts connections/scripts/styles/media to the same origin and blocks embedding. All six local desktop/mobile Chromium checks passed, including safe text rendering, incorrect quotations, changed snapshots and no external requests during the tested interaction.

No exposed credential or confirmed exploitable vulnerability was identified within these reviewed paths. This is a bounded local review, not a managed Codex Security scan, penetration test or security certification. The managed scan service was unavailable in the session.

## Authority and network inventory

This public candidate serves fixed fictional JSON/audio and browser verification code. It has no runtime backend or provider adapter. The browser checker is not a trusted publisher signature or factual verification service.

The podcast fetches its fixed same-origin JSON and MP3 assets, then uses a local object URL for assembled WAV playback and export. There is no arbitrary URL fetcher, visitor upload, paid model/TTS call, account service or analytics implementation.

## Coverage and limitations

Only the viewer release candidate and selected active-site paths are covered. The private generation backend, historical hosting artifacts, server account controls and all prior copies are outside this review. An active-site 404 is not evidence that a file was never exposed or that previous copies have been erased. Checksums and exact quotations provide structural traceability, not authenticity or truth.

The checks combined local default-rule secret scans, tracked-file inventories, lockfile advisory checks, and manual review of input/rendering/authority paths. No live keys were exercised. The public Git history available locally was checked; unreferenced/deleted objects, forks, caches and unrelated private repositories were not cleared. Screenshots and media were inventoried for provenance; binary files are not exhaustively analyzed for embedded secrets.

Repeat [the release checks](../SECURITY.md) after code, dependency, configuration or deployment changes.

## Public verifier follow-up

The verifier now rejects malformed/missing numeric identity fields and invalid source-field shapes before checking hashes. A DOM-free module is shared with Node tests. Eight fresh deterministic cases replace stored fixture pass flags; an explicit reversed-number counterexample documents the difference between token membership and semantic correctness. No network import, provider endpoint or new credential requirement is introduced.

## Product showcase extension — 2026-11-29

Reviewed the new static catalog, same-origin audio loader, PCM encoder and safe-text transcript/source rendering. MP3 byte counts/hashes are checked before decoding; a tampered MP3 is refused in browser acceptance. Selection and assembly make no external inference or analytics call. The generated narration assets contain fictional scripts and a stock synthetic voice; model weights and private feeds are excluded. Browser acceptance checks desktop/mobile playback, source exclusions, export and empty selections. Source/history secret scans are rerun before release. This scoped review does not establish absence of every vulnerability.

## Single-page cleanup — 2026-11-29

Removed the separate evidence UI, its scripts/styles, its obsolete Flite audio and its RSS export. Historical source regression fixtures now live under tests/fixtures, outside the hosted output. The current podcast retains safe-text source inspection and the shared verifier. Both former evidence URL forms redirect to the podcast; no new backend or external request is added.
