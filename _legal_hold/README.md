# Legal hold / evidence (reversible)

This folder keeps evidence and test helpers for the 2027-01 legal-gate branch. Nothing here is deleted from the published site.

## Florida curfew evidence (pre-fix)

Before this branch, `florida/teen/` and `states.json` used absolute FLHSMV web quotes:

- `Driving is only allowed between 6 a.m. and 11 p.m.`
- `Driving is only allowed between 5 a.m. and 1 a.m`

Those lines omitted the age 16 vs 17 split and the work / licensed-adult exceptions in Florida Statutes s. 322.16 and the Official Florida Driver License Handbook (rev. 08/2023). They remain in git history on `main` and in `_research/c1.json`.

## Live vs repo (consent)

On 1 Jan 2027 UTC, the live homepage loaded `googletagmanager.com/gtag/js` and a GA4 `collect` hit before Accept. The repo branch keeps GA4 loader gated until Accept (and treats GPC as Reject). Live behavior must be ported when this PR is approved for deploy; do not merge/deploy from this branch without owner approval.

## Tests

`consent_a11y_tests.mjs` is a helper used during the gate. Results were written to `/LEGAL_GATE_TEST_RESULTS.json` at the repo root.
