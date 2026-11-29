# Evidence decisions

The example problem is reviewing a briefing after its source changes. A saved claim must retain its original context while current output can use corrected evidence.

| Requirement | Decision | Evidence |
| --- | --- | --- |
| Inspect an exact quotation | Bind source/item identity, hash and Unicode code-point offset. | `web/evidence.js` and the cross-language Unicode fixture. |
| Retain history without silently treating it as current | Keep revision identity separate from current/archive status. | Earlier/corrected source controls; current-only chapter validation. |
| Make demonstration results reproducible | Run eight deterministic cases from public code in Node and the browser. | `web/evaluation.js`, `npm run check:fixtures`; no canned pass flags. |
| Avoid false attribution | Recognize only the supplied supported byline basis; retain unknown for a name mention. | Conservative attribution fixture. |
| Keep text safe to inspect | Render source text as text nodes, not HTML. | Browser test with injected-looking source markup. |

Numeric membership is deliberately limited. A sentence reversing `18 of 20` to `20 of 18` still contains supported numeric tokens; a test records that counterexample. Semantic support needs a different evaluation method and review.

The public checker does not authenticate publishers, evaluate arbitrary generated narration, or run the private generation pipeline. Fictional artifacts make the interface inspectable without exposing private subscriptions or operating data.

JD Levine owns the project direction and public release scope. Codex assisted implementation, verification and documentation.
