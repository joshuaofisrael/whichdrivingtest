# Legal gate report — whichdrivingtest.com (2027-01-01)

Branch: `legal-gate-2027-01`. Draft PR only. Do not merge. Do not deploy. Cloudflare untouched.

## Overlapping open PRs (as of 2027-01-01)

| PR | Title | Overlap note |
| --- | --- | --- |
| [#12](https://github.com/joshuaofisrael/whichdrivingtest/pull/12) | Keep uncovered states off the index until they have official sources | Low overlap with this gate |
| [#13](https://github.com/joshuaofisrael/whichdrivingtest/pull/13) | Load GA4 on every visit with Consent Mode v2 | Conflicts with this brief’s conservative gate (no gtag fetch until Accept). **Live already matches PR #13 behavior** (eager `gtag/js` + collect before Accept). This branch keeps/improves loader gating + GPC |
| [#14](https://github.com/joshuaofisrael/whichdrivingtest/pull/14) | Match state-hub snippets to age and restriction queries | Touches `states.json` / florida hub / teen tables; does not correct FL age 16/17 curfew accuracy on `main` |

## Issue table

| domain | exact URL | observed issue | priority | current evidence | fix made | test results | unresolved / owner |
| --- | --- | --- | --- | --- | --- | --- | --- |
| whichdrivingtest.com | https://whichdrivingtest.com/florida/teen/ | Age 16 and 17 night rules conflated into absolute “only allowed” windows; exceptions omitted; learner daylight/10 p.m. rule missing from night section | P0 | Live+repo (pre-fix): Quick answer Night rule = “Driving is only allowed between 6 a.m. and 11 p.m.”; orphan line “Driving is only allowed between 5 a.m. and 1 a.m”. Official: handbook rev. 08/2023 Restrictions for Minors; s. 322.16(2)–(3) (checked 2027-01-01T02:35:41Z). FLHSMV teen HTML returned maintenance outage page same timestamp | Rewrote `curfew` + `teen_points` in `_build/data/states.json`; cite statute + handbook; rebuilt `/florida/teen/`, `/florida/`, `/guides/teen-licensing/` | Local page shows age 16 11 p.m.–6 a.m. and age 17 1 a.m.–5 a.m. with work / age-21 accompaniment exceptions; FAQ updated; `check.py` 0 issues | FLHSMV teen web page still down at check time — re-open when outage ends (Joshua). Counsel not required for paraphrase accuracy, but statute application is not legal advice |
| whichdrivingtest.com | https://whichdrivingtest.com/michigan/teen/ | Primary curfew/passenger fields truncated at “except when:” / “except:” | P0 sample | `states.json` curfew ended at “except when:”; MI SOS FAQ lists employment, authorized activity, parent/guardian/adult 21+ (checked 2027-01-01) | Completed Level 2 night and passenger exception text from official FAQ | Page shows completed exceptions | Full MI matrix vs every FAQ bullet still unverified (Joshua) |
| whichdrivingtest.com | https://whichdrivingtest.com/connecticut/teen/ | Curfew stated without CT DMV exceptions (employment, school, medical, religious, qualified adult) | P0 sample | Official CT teen restrictions page lists “unless it is for: Employment School …” (checked 2027-01-01) | Curfew field updated with those exception categories | Page shows exceptions | Exact school-activity detail still summarized; confirm wording on next CT open (Joshua) |
| whichdrivingtest.com | https://whichdrivingtest.com/alaska/teen/ | Hub `curfew` field omitted exceptions that already appeared in teen_points | P0 sample | Provisional night rule exceptions (adult 21+ or work most direct route) were in points but not `curfew` | Aligned `curfew` with exception language | Page night rule includes exceptions | no finding beyond alignment |
| whichdrivingtest.com | https://whichdrivingtest.com/ (live) | Live loads GA4 `gtag/js` + collect + `_ga` cookies before Accept; no GPC reject | P0 | Live HTML has `<script async src="https://www.googletagmanager.com/gtag/js?id=G-CZDQRN3V8F">`; live `consent.js` only updates consent mode and never gates the loader. Consent test 2027-01-01: live-US/EEA/GPC each had 2 nonessential requests before interaction | Branch keeps Consent Mode denied defaults, fetches gtag only after Accept, treats GPC as Reject, strips `page_location` to origin+path, updates privacy/ad text | Local consent test: 0 nonessential before/reject/GPC; after Accept gtag loads. Live remains broken until deploy | **Live-only / ahead of repo — fix must be ported on approved deploy (Joshua). Open PR #13 would move the opposite direction** |
| whichdrivingtest.com | https://whichdrivingtest.com/privacy/ | Privacy claimed AdSense meta+loader while build detaches AdSense; ads.txt empty; no GPC / page_location / teen-audience language | P1 | `render.adsense_html()` returns `""`; `write_ads_txt()` writes empty file; privacy still described AdSense verification loader | Privacy + ad-disclosure rewritten to match detached AdSense, GPC, path-only analytics, no on-site PII forms, teen-audience note | Local privacy text matches; consent test consistent on branch | Certified CMP for future EEA personalized ads unresolved (Joshua). Not a legal compliance certification |
| whichdrivingtest.com | https://whichdrivingtest.com/image-policy/ | Contradicted itself: photos are AI-generated vs “This version has no AI generated images” | P1 | Both sentences present on live/repo image-policy | Single AI-illustration section | Contradiction removed | no finding |
| whichdrivingtest.com | https://whichdrivingtest.com/about/ | Operator LLC not named on About (only on some legal pages) | P1 | About body lacked LLC line; check.py previously forbade LLC outside a small legal set | Named Joshua Israel Ventures LLC on About; allowed About in `check.py` LEGAL set | About shows trade-name/LLC line | Brand/DBA/trademark clearance with counsel (counsel) |
| whichdrivingtest.com | sitewide banners / disclaimer | Implied DMV/government affiliation | monitor | Banner: “Not a government site. Not affiliated with any DMV.” Disclaimer + footer same. No “official partner/endorsed by DMV” hits in HTML scan | Left intact (adequate) | Affiliation scan: no finding | no finding |
| whichdrivingtest.com | handbook / statute use | Risk of copied official handbook text beyond short quotes | monitor | Pre-fix FL night lines were short absolute quotes from FLHSMV web scrape; post-fix uses short paraphrase + links to handbook PDF and s. 322.16; no PDF embed | Kept short paraphrases; evidence in `_legal_hold/` | Manual review | Ongoing quote length discipline (Joshua) |
| whichdrivingtest.com | teen pages as minor audience / child-directed data | Possible child-directed collection | P1 | Teen content for ~15–17 drivers; privacy said general audience under-13 only. No `<form>`, email inputs, newsletter, or age-gate found. GA4 gated on branch | Clarified Children and teen readers section; confirmed no child PII forms | Form scan: no finding. Consent local: GA4 off until Accept | COPPA “actual audience” classification for teen GDL content still unverified by specialist (counsel / privacy specialist). Keep nonessential tracking gated |
| whichdrivingtest.com | Georgia Class D midnight–5 a.m. “no exceptions” | Sampled absolute night rule | monitor | Official DDS FAQ: “May not drive between … midnight and 5:00 a.m, no exceptions.” | No change (matches official absolute rule) | no finding for over-restriction | no finding |
| whichdrivingtest.com | New Jersey / Tennessee night rules | Possible missing exceptions | monitor | NJ official URL returned 404 in this pass; TN Safety GDL page returned 403 | No content change; recorded | Source pages not verified this pass | Re-check NJ/TN when sources open (Joshua) |
| whichdrivingtest.com | legal pages inventory | Missing legal/contact pages | P1 | Required about/contact/privacy/terms/disclaimer/copyright/ad-disclosure/image-policy (+ methodology) present and linked from home | Left pages; updated privacy/ad/image/about | legal_gate.py: 0 HOLD_REVIEW; link check local+live for changed URLs: 0 broken | Monitored contact responsiveness not tested (Joshua) |
| whichdrivingtest.com | third-party datasets / images | Outside-source rights | P1 | No RCDB/CruiseMapper/F1-style datasets. Images are site AI illustrations + original logo/og/favicon | `license-manifest.csv` created | Manifest rows recorded; no commercial stock license files found | Attribution ≠ permission; AI model training-license chain not documented (Joshua) |
| whichdrivingtest.com | accessibility WCAG 2.2 AA target | Automated a11y gaps | P1 | axe-core on `/`, `/florida/teen/`, `/privacy/` | No code change required from axe | Local+live axe: 0 violations on those three pages (automated only) | Manual keyboard/screenreader flows unverified; automation ≠ conformance (Joshua) |
| whichdrivingtest.com | Cloudflare Web Analytics beacon | Always-on cookieless beacon | monitor | Beacon loads without consent; privacy discloses cookieless CF analytics | Left as disclosed necessary-ish measurement; GA4 still gated | Matches privacy text | Confirm product classification with counsel if needed (counsel) |

## Tests actually run

| Test | Result |
| --- | --- |
| `python3 _build/build.py` | Pass (358 pages) |
| `python3 _build/check.py` | Pass (0 issues) |
| `python3 _build/legal_gate.py check --no-queue` | Pass (0 HOLD_REVIEW) |
| Consent Playwright (US en-US/America/New_York; EEA-like de-DE/Europe/Berlin; Sec-GPC / `navigator.globalPrivacyControl`) on local `127.0.0.1:8765` and live | Local: 0 nonessential tracking requests before consent / after reject / under GPC; Accept loads gtag. Live: gtag+collect before Accept (live-only defect). Real geo-IP not simulated |
| axe-core (`@axe-core/playwright`, wcag2a/aa + 2.1/2.2 aa tags) on home, Florida teen, privacy | 0 violations local and live on those URLs |
| Link checks on changed/legal URLs | 0 broken local and live |
| Official FL sources | Statute 200 OK; handbook PDF 200 OK (~6.4 MB); FLHSMV teen HTML = maintenance outage page |

Raw machine output: `LEGAL_GATE_TEST_RESULTS.json`. Helper: `_legal_hold/consent_a11y_tests.mjs`.

## Unverified (plain)

- Whether live Cloudflare Pages will pick up this branch without a separate Pages deploy step (owner deploy approval required; this agent will not deploy).
- Full re-verification of every state’s night/passenger matrix against primary sources (only FL fully corrected; MI/CT/AK sampled).
- Counsel review of LLC branding, teen-audience privacy classification, and future AdSense/CMP.
- Handbook/PDF copyright risk beyond short paraphrase practice.
