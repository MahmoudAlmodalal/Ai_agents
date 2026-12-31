# Verification of the sequential project path

The current behavioral suite is Playwright under `e2e/`. The original four-tier source-text harness has been retired: file existence, copied search implementations, fixed lecture counts and a pending-lecture page do not establish working student journeys. Its historical implementation remains in Git.

## Commands

For a repeatable pre-delivery gate from the repository root, install dependencies
with `npm ci` and ensure Node.js, npm and Python 3 (`python3`) are available:

```sh
npm run verify:production
```

This runs TypeScript checking, unit tests, a fresh production build, then
`npm run check:build`. A failed stage stops the command. Stop any server using
the checkout first; the build replaces its generated output. The command is
local and can also be used by a CI job, but does not configure CI, deploy the
site, or run Chromium. Use the separate browser steps below. When an unchanged
production build already exists, run `npm run check:build` to inspect that
output without rebuilding. It does not verify that the output matches new
source edits.

Individual stages and browser commands:

```sh
npm run lint
npm run test:unit
npx playwright install chromium
npm run test:e2e
npm run build
```

The unit command discovers `*.test.ts` and `*.test.tsx` under `src/` and runs them without a browser or server. For a focused unit check, pass a Node test filter, for example:

```sh
npm run test:unit -- --test-name-pattern="quiz"
```

Use Playwright separately for learner journeys and production-style offline behavior. A unit pass does not replace those checks.

After `npm run build`, `npm run check:build` includes `python3 scripts/check_built_fragments.py` to catch internal jump links that point to an ID missing from the destination HTML. This checks destinations present in the build, not external links, redirects without an HTML destination, or browser behavior on click.

For a focused production check, build first, then let Playwright start that exact build on an unused port:

```sh
npm run build
E2E_SERVER=production E2E_PORT=3200 npm run test:e2e -- e2e/course-touch-targets.spec.ts e2e/borrowhub-case-index.spec.ts e2e/offline-bundles.spec.ts
```

These files cover different questions: touch-target dimensions at phone widths,
keyboard links to individual BorrowHub cases (including with JavaScript
disabled), and saved lessons after the browser loses its connection. The first
two passing does not imply the third ran or passed. Do not rebuild the same
checkout while its production test server is running.


`scripts/verify-all.ts` now forwards to the same Playwright suite. It accepts Playwright file paths and options; its legacy `--json` switch maps to `--reporter=json`. Retired `--tier` and `--milestone` filters fail with migration guidance instead of silently ignoring them. The JSON format is Playwright's reporter format.

### Investigating a slow reader transition

The exact return-scope tests in `e2e/example-directory-return-scope.spec.ts`
retain the normal assertion deadline. On a failure, the test runner emits
`[reader navigation]` with bounded, same-origin target/chunk request,
response, completion and main-frame navigation events. Event times show
when Playwright observed them; a response is not a completed body, a
completed body is not a route commit or heading paint, and none alone
establishes a root cause. The trace excludes URL queries, fragments,
response bodies, learner search/storage and cross-origin requests.
Set `AI_READER_NAVIGATION_TRACE=1` for successful comparisons too.
The helper neither retries nor changes the application, and it removes
its own listeners after each assertion. Keep the original failed result
even if a serial rerun passes.

## Boundaries under test

- Browser journeys: index, full reading and preview, previous/next boundaries, prompts and actual clipboard writes, reference pages, favorites/history compatibility, theme, print invocation and speech API support.
- Public storage boundary: checklist identity, migration, malformed data and blocked storage. Selecting a criterion records self-assessment; it does not certify mastery.
- Responsive reading and keyboard access: landing-to-reader widths 390, 768,
  1024, 1366 and 1440; core touch targets measured separately at 320 and 360.
  Checks cover RTL prose, LTR technical content and overflow on the tested pages.
- Educational review: inspect each published topic's inputs, steps, prompt, exercise and expected output, and whether the output supplies the next step. See `docs/edu-review/` and `docs/ISSUES_26_31_37_REVIEW.md` for evidence and limits.

Tests use the registered path rather than treating an old ordinal ID as a new topic. Ambiguous historical saves must remain preserved and visibly unresolved. Download links require real available files; unavailable materials must not expose dummy actions.

## Running safely

The default Playwright config starts a development server on port 3000 (`E2E_PORT` overrides it) and runs one worker. Server reuse is opt-in with `E2E_REUSE_SERVER=1`; the same setting applies locally and in CI. `E2E_SERVER=production` selects `npm run start` instead of the development server, so Playwright can either launch the built production app or reuse an existing production server on the selected port.

For example, after building once and starting the production app on port 3200, run:

```sh
E2E_SERVER=production E2E_REUSE_SERVER=1 E2E_PORT=3200 npm run test:e2e
```

The command selects port 3200 and reuses the server already listening there. If no server is available, Playwright launches the production command selected by `E2E_SERVER`. Use a port dedicated to the expected server when enabling reuse. Avoid simultaneous Next.js builds and servers on constrained machines.

If Google Chrome is already installed, `E2E_BROWSER_CHANNEL=chrome npm run test:e2e` selects it without downloading bundled Chromium. Omit the variable to use Playwright's default browser.

Run focused files during development; run the full suite after integration. Repeat only affected tests after a correction. Typechecking and build success are complementary checks, not educational or browser evidence.

Record **Passed**, **Failed**, or **Not Run** with the command and actual observation. Speech API stubs do not prove audible Arabic playback. Capturing `window.print` does not verify a native print dialog or paper output. Content-owner approval remains separate from automated and agent educational reviews; the already-closed pilot #33 remains unchanged, and no new acceptance is inferred from this verification.

For a short human walkthrough of a pinned revision (MVP output, React update comparison, and extracted material), use the [course review card](docs/COURSE_REVIEW_CARD.md). Its observation fields start as Not Run; it is not a replacement for the affected browser suites.

### Offline regression record (2026-12-26 UTC)

**Passed: 118/118** in one Chromium run (5.3 minutes), using a clean checkout
with the same source tree as
[`a28d126c6e2ea23d26983509fcd4b9a73d320f95`](https://github.com/MahmoudAlmodalal/Ai_agents/commit/a28d126c6e2ea23d26983509fcd4b9a73d320f95)
on the separate course branch. This is a dated local production-build
observation, not an evergreen status or a deployment approval.

Environment: Linux x86_64, Node 24.24.0, npm 11.21.3, Playwright 1.64.1,
Chromium 158.0.8127.0. The local run used an installed Chromium binary
through a temporary Playwright configuration extending the repository
configuration (`executablePath`, `--no-sandbox`, `--disable-dev-shm-usage`
for the isolated test environment). A reviewer with the standard installed
Playwright Chromium can repeat the same suite selection on that revision:

```sh
npm ci
npx playwright install chromium
npm run verify:production
E2E_SERVER=production E2E_PORT=3200 npm run test:e2e -- e2e/offline-bundles.spec.ts --fully-parallel --workers=5 --timeout=120000
```

Use fewer workers if the machine is constrained. Record the actual browser
and options used. The observed run used five workers and a local production
server, with actual network-disconnected contexts and cache checks in the
relevant cases. It exercises saved readers, version/payload consistency,
failure and rollback paths, keyboard navigation, local searches, worksheets,
source files and quiz records with synthetic data. The previous full run on
[`808e963c5df54c2d251af8c66edc15769a5abade`](https://github.com/MahmoudAlmodalal/Ai_agents/commit/808e963c5df54c2d251af8c66edc15769a5abade)
recorded 115 passed and three failed: two fresh-save tests expected outdated
lesson versions and one expected the old keyboard tab order before empty
library search was available. The three passed individually after test
correction; the 118/118 result above is the subsequent complete run, not a
sum of separate runs. No application behavior was changed by those three
test corrections.

On the tested revision, the separate `npm run verify:production` gate also
passed (422 unit tests, production build, three payload guards, 6,705 local
fragment links across 196 built HTML pages). The earlier two actual archive
index checks recorded at
[`9fc8e402c2687b8d9d7ae87a16b51ad0479978c6`](https://github.com/MahmoudAlmodalal/Ai_agents/commit/9fc8e402c2687b8d9d7ae87a16b51ad0479978c6)
passed for both the materials-only and personal ZIPs: 58 lessons, 209
authored destinations, and 129 per-example returns in **each** extracted
bundle, with native keyboard navigation, no JavaScript and no network.
Those are two separate archive checks, not additional cases in the 118.

**Not Run by this audit:** the entire Playwright repository suite, other
browser engines or real student devices, live deployed hosting, external
video playback, and cross-device restoration. The offline scope remains
this browser profile; a test pass does not establish student mastery or
content-owner acceptance. Re-run the affected checks at the actual candidate
revision before relying on this evidence for a release.

### Offline and text-enlargement regression records (2026-12-27 UTC)

- **Offline bundles: 121/121 passed in one Chromium run (11.2 minutes)** on
  [dd4817ed79f7fd22fa44d105dbf8cd201928b4a7](https://github.com/MahmoudAlmodalal/Ai_agents/commit/dd4817ed79f7fd22fa44d105dbf8cd201928b4a7).
  An earlier complete run on
  [c40a90671ab319b37a69791a17f512516fbfda07](https://github.com/MahmoudAlmodalal/Ai_agents/commit/c40a90671ab319b37a69791a17f512516fbfda07)
  had 114 passes and seven failures: fresh saved lessons had the current
  authored revision, but the tests expected old literal versions. Twelve
  fresh-cache tests were changed to compare the emitted lesson and actual
  stored manifest/payload against the independent authored registry, rather
  than just a hardcoded number. All twelve passed in a focused run before
  the successful full rerun. Intentional older-cache fixtures and scenario
  assertions were retained; no application or lesson content changed in
  that correction.
- **Dedicated text-enlargement subset: 99/99 passed in one Chromium run
  (5.8 minutes)** across 29 spec files on
  [c40a90671ab319b37a69791a17f512516fbfda07](https://github.com/MahmoudAlmodalal/Ai_agents/commit/c40a90671ab319b37a69791a17f512516fbfda07).
  This includes all 58 readers and representative public and interactive
  surfaces, including script-disabled paths, 320px layouts, larger root
  text, keyboard reachability and verified offline/download behavior where
  specified by the tests. It does not certify every WCAG requirement.

Both used Linux, Node 24.24.0, npm 11.21.3, Playwright 1.64.1 and installed
Chromium 158.0.8127.0 with a local production server. The offline rerun
used two workers and the existing isolated Chromium configuration
described above. Use the following selections at their respective pinned
revisions (with a standard installed Playwright Chromium):

```sh
npm run verify:production
E2E_SERVER=production E2E_PORT=3200 npm run test:e2e -- e2e/offline-bundles.spec.ts --fully-parallel --workers=2 --timeout=150000
E2E_SERVER=production E2E_PORT=3200 npm run test:e2e -- text-enlargement.spec.ts --fully-parallel --workers=2 --timeout=150000
```

The production gate passed on the offline test-correction tree: 446 unit
tests, production build, three payload guards, and 7,445 local fragment
links across 197 built HTML pages with none missing.

**Not Run by these records:** the complete discovered 3,357-test / 466-spec
Playwright suite, other browser engines, real mobile devices, human
content and accessibility review, deployed hosting, or cross-device
restoration. The two subsets are dated evidence, not a release approval
or a sum of all passing tests. Rerun relevant checks at the candidate
revision before shipping.

### Sequential project path regression (2026-12-27 UTC)

**Passed: 247/247 in one Chromium run (4.8 minutes)** across all 20
`e2e/path` files on
[f63713fd72884f95e1cdf138f9cbf83716f2f0f8](https://github.com/MahmoudAlmodalal/Ai_agents/commit/f63713fd72884f95e1cdf138f9cbf83716f2f0f8).
This uses the same local production server and isolated Chromium setup
described above, with two workers and no retries:

```sh
E2E_SERVER=production E2E_PORT=3200 npm run test:e2e -- e2e/path --fully-parallel --workers=2 --timeout=150000
```

The first full run
([748fa05eb8fb24fe6cd63b8253799fc19aa3a1cb](https://github.com/MahmoudAlmodalal/Ai_agents/commit/748fa05eb8fb24fe6cd63b8253799fc19aa3a1cb))
recorded 233 passes and 14 failures. One exposed an inconsistent
`DESIGN.md` path; Topic 29 produces the root file, while a Topic 34
example and some planning surfaces incorrectly referenced
`docs/DESIGN.md`. The content correction
([787e5ca792530be7695deec4f6d30a828c57b4e8](https://github.com/MahmoudAlmodalal/Ai_agents/commit/787e5ca792530be7695deec4f6d30a828c57b4e8))
passed 447 unit tests and six focused browser cases, including offline
save and extracted archives. Only Topic 34's authored revision changed.
A broader 55-case selection recorded 53 passes, one ambiguous test
locator and one directory navigation timeout; both remaining cases
passed on separate reruns (the isolated 56-lab directory case took
2.3 minutes). That is not a single 55/55 run.

The other 13 original path failures were test selectors targeting the
first or wrong matching example/control after additional content or
navigation had been added. They were corrected to verify the intended
source, exact copied bytes, actual rendered SVG, named navigation,
six reference screen IDs, and unapproved video status. All 13 passed
in the focused run
([0812223e4c6610a2c3fa140c82737ba222c90568](https://github.com/MahmoudAlmodalal/Ai_agents/commit/0812223e4c6610a2c3fa140c82737ba222c90568)).
The next complete run had 246 passes and one failed keyboard-focus
assertion in the diagram lab. Its test now waits for the actual
enabled tabs and initial focus, since server-rendered tabs are
deliberately disabled until hydration. Five focused repetitions
passed; the complete 247/247 result above is the subsequent run,
not a sum of earlier passes.

These are simulated learner journeys and local browser observations,
not a live deployment, real mobile device or independent educational
acceptance. They do not exercise the entire Playwright suite.

### Dashboard, archive and recent-history regression (2026-12-27 UTC)

**Passed: 47/47 in one Chromium run (2.6 minutes)**, the entire
`e2e/dashboard-prompt-export.spec.ts` file on
[ce67a4fffd5b4f776a6147dcdfcd328df433f68f](https://github.com/MahmoudAlmodalal/Ai_agents/commit/ce67a4fffd5b4f776a6147dcdfcd328df433f68f).
The two actual extracted archives each verified 58 archived lessons,
282 exact authored destinations and 201 native per-example returns with
the browser disconnected and JavaScript disabled. The personal ZIP's
late history-read failure was reproduced before the correction; the
corrected export reports that key as unconfirmed while preserving
independently readable favorites, and does not replay pending writes
to either topic key. The materials-only archive does not access those
keys or include learner records. This is not a test of restoration.

Earlier, 69/69 browser cases in seven selected history, dashboard,
preview, entry and home text-enlargement spec files passed on
[fc2b1f4fd4be938b09e107044f76b437d673d087](https://github.com/MahmoudAlmodalal/Ai_agents/commit/fc2b1f4fd4be938b09e107044f76b437d673d087).
They include a blocked-history A→B→A revisit, independently unconfirmed
history status, fresh read-only retry and unchanged favorites/legacy
records, including a 320px viewport with larger root text. The
production gate passed on the later export-correction app tree (455
unit tests, production build, three payload guards and 7,445 local
fragment links across 197 emitted HTML pages).

Repeat the dashboard suite on its exact tested revision:

```sh
E2E_SERVER=production E2E_PORT=3200 npm run test:e2e -- e2e/dashboard-prompt-export.spec.ts --fully-parallel --workers=2 --timeout=300000
```

The local run used the Chromium configuration described above and
synthetic browser profiles. These dated selections do not test the
whole Playwright repository, deployed hosting, real student devices,
or cross-device restoration.

### Read-only personal exports and badge recovery (2026-12-27 UTC)

**Passed: 53/53 dashboard/archive tests in one Chromium run (3.1 minutes)**
on
[589ccc6f18f14594658a7c631d62a2aff8817310](https://github.com/MahmoudAlmodalal/Ai_agents/commit/589ccc6f18f14594658a7c631d62a2aff8817310).
The previous 47-case run is preserved as dated evidence above. Added
regressions directly reproduced and then verified pending writes in
history, manual prompt customization, quiz/practical assessment,
legacy checklist and badge stores. The final focused-dashboard test
spied on the seven learner keys and legacy checkbox prefix: the
materials download performed no reads, writes or removals of those
keys, and the personal download performed reads but no writes or
removals. No window focus event occurred during those downloads.
Separate tests confirmed that pending session evidence remains
unconfirmed and that downloading is not a badge-award or revocation
decision. Normal independent recovery can still persist intended
changes afterward.

**Passed: 71/71 in one Chromium run (3.5 minutes)** on
[148b53e27511353b245e3c40985d97ddabfaeb5c](https://github.com/MahmoudAlmodalal/Ai_agents/commit/148b53e27511353b245e3c40985d97ddabfaeb5c),
including all 54 dashboard/archive cases, status-navigation and
dashboard text-enlargement files. This also verifies the separate
badge-retry action: a previously blocked badge shows an unconfirmed
local state, a deliberate retry writes only the badge key, keyboard
focus remains on the action, and the 320px layout fits at 32px root
text. The production gate passed with 463 unit tests, three payload
guards and 7,445 local fragment links across 197 emitted pages.

```sh
E2E_SERVER=production E2E_PORT=3200 npm run test:e2e -- e2e/dashboard-prompt-export.spec.ts e2e/dashboard-status-navigation.spec.ts e2e/dashboard-text-enlargement.spec.ts --fully-parallel --workers=2 --timeout=300000
```

The evidence covers actual ZIP bytes and synthetic browser storage,
not a deployed environment, real mobile device, cross-device restore,
or all possible browser/storage behaviors. These records are separate
runs; do not add their counts and call that a single suite pass.

### Related learner journeys and new examples (2026-12-27 UTC)

Dated, separate production Chromium runs are recorded here to make
the review reproducible; they are not a single cumulative suite:

| Scope | Tested GitHub revision | Result |
| --- | --- | --- |
| Prompt catalog, editor, variables, private downloads and FAQ | [5378638eefc0e7c9cf5e5407d35564626a9d2193](https://github.com/MahmoudAlmodalal/Ai_agents/commit/5378638eefc0e7c9cf5e5407d35564626a9d2193) | 173/173 (4.2 min) |
| Start routes, workshop, starter drafts and actual training-file README examples | [56489d80f01a00de97e634d1292ccf883f5233ef](https://github.com/MahmoudAlmodalal/Ai_agents/commit/56489d80f01a00de97e634d1292ccf883f5233ef) | 115/115 (2.3 min) |
| Cache filter-key example, saved lesson, extracted archive cross-reference and auth exercise | [3d3559da977706bed4715063fceeef97e45e92a9](https://github.com/MahmoudAlmodalal/Ai_agents/commit/3d3559da977706bed4715063fceeef97e45e92a9) | 13/13 (27.6 s) |
| Example directories, source names, reader links/hints/adjacency and other cache labs | [3d3559da977706bed4715063fceeef97e45e92a9](https://github.com/MahmoudAlmodalal/Ai_agents/commit/3d3559da977706bed4715063fceeef97e45e92a9) | 35/35 (1.7 min) |
| CSV literal field example, saved lesson, archive indexes and release CSV fixtures | [a4468f91a29ffd0031ff835c08fe92f38aee2f59](https://github.com/MahmoudAlmodalal/Ai_agents/commit/a4468f91a29ffd0031ff835c08fe92f38aee2f59) | 18/18 (1.1 min) |

For the first two full grouped runs, use the corresponding tested
revision and a fresh production build:

```sh
E2E_SERVER=production E2E_PORT=3200 npm run test:e2e -- e2e/prompt-*.spec.ts e2e/backend-prompt-private-download.spec.ts e2e/faq-suggestions.spec.ts e2e/faq-text-enlargement.spec.ts --fully-parallel --workers=2 --timeout=300000
E2E_SERVER=production E2E_PORT=3200 npm run test:e2e -- e2e/start-*.spec.ts e2e/workshop-*.spec.ts e2e/project-starter-drafts.spec.ts e2e/readme-training-guide.spec.ts --fully-parallel --workers=2 --timeout=300000
```

To rerun the 18-case CSV group on its tested revision:

```sh
E2E_SERVER=production E2E_PORT=3200 npm run test:e2e -- e2e/python-csv-roundtrip.spec.ts e2e/readme-archive-index-guide.spec.ts e2e/production-csv-archive.spec.ts e2e/release-csv-byte-proof.spec.ts e2e/local-example-code-labels.spec.ts --fully-parallel --workers=2 --timeout=300000
```

The latest dated build in this table had 464 passing unit tests,
three payload guards, and 7,458 local fragment references across
197 emitted HTML pages. The two new Python examples were executed
from their actual rendered source; deliberate faulty variants failed
assertions. Both extracted ZIPs preserved the exact source, and
the filename indexes matched 183 explicit names across 56 named
lessons. The cache example is an in-memory simulation, not a Redis
load or database test. The CSV test parses literal fields, not a
spreadsheet application, formula evaluation or safety certification.
No real student records, production deployments or physical phone
tests are represented in this evidence.

### Integrated learner-path and code discovery regression (2026-12-27 UTC)

**Passed: 304/304 in one Chromium run (5.8 minutes)** on
[0762747caeae09f1edbe25bac41533778f2e9bd1](https://github.com/MahmoudAlmodalal/Ai_agents/commit/0762747caeae09f1edbe25bac41533778f2e9bd1).
The worktree was clean before the run and matched that branch revision's
source tree. The production output was built from those same sources; the
separate production gate passed TypeScript, 466 unit tests, three payload
guards, and 7,467 local fragment checks across 197 built HTML pages.

The selection includes all 20 sequential project-path spec files, plus
home and missing-link code recovery, native and interactive example
directories, optional exact code paths, training-code references,
actual extracted README archive indexes and mobile saved-lesson cards.
It verifies search priority, keyboard focus and return, actual named
destinations, and selected saved/offline behavior. The expected 404 tests
deliberately visit unknown addresses; Next.js logged NoFallbackError
while the assertions checked that recovery was usable.

Reproduce on the pinned source revision with standard installed Chromium:

```sh
npm ci
npx playwright install chromium
npm run verify:production
E2E_SERVER=production E2E_PORT=3200 npm run test:e2e -- \
  e2e/path e2e/home-code-reference-search.spec.ts e2e/topic-recovery.spec.ts \
  e2e/example-directory-code-filenames.spec.ts e2e/optional-code-path-search.spec.ts \
  e2e/training-code-reference.spec.ts e2e/readme-archive-index-guide.spec.ts \
  e2e/saved-card-mobile.spec.ts --fully-parallel --workers=2 --timeout=150000
```

The observed run used the same isolated Chromium 158 configuration,
Linux, Node.js 24.24.0 and Playwright 1.64.1 described above, two workers,
no retries and local production output. The catalog at that revision contains
286 authored example headings. A name in a code header does not prove
that a standalone downloadable source exists; an online index hit is not evidence
that an older browser-local copy contains that example.

Separate targeted runs on their own pinned revisions (do not add
these totals to 304):

| Scope | Tested GitHub revision | Result |
| --- | --- | --- |
| Saved partial code-name lookup, exact optional paths, local files, retry and enlarged text | [675d94a5fbb40e84e57ec9e315c69ddcffbd2f16](https://github.com/MahmoudAlmodalal/Ai_agents/commit/675d94a5fbb40e84e57ec9e315c69ddcffbd2f16) | 18/18 (2.7 min) |
| JSON ID precision, compatibility, actual source, saved copy and both ZIPs | [3006a3723be3913011d07d0723e20f6a52e68384](https://github.com/MahmoudAlmodalal/Ai_agents/commit/3006a3723be3913011d07d0723e20f6a52e68384) | 20/20 (42.3 s) |
| Integration reader: 19 strict local GET cases, ID/quantity validation, 304, rate limit, calendar and stale write | [7aaf980d641cabe518708fca1a4044ef5303a4ed](https://github.com/MahmoudAlmodalal/Ai_agents/commit/7aaf980d641cabe518708fca1a4044ef5303a4ed) | 22/22 (1.0 min) |
| Empty-loop fixture, assertion strength, row identity, pairwise coverage, saved copy and both ZIPs | [0762747caeae09f1edbe25bac41533778f2e9bd1](https://github.com/MahmoudAlmodalal/Ai_agents/commit/0762747caeae09f1edbe25bac41533778f2e9bd1) | 17/17 (59.0 s) |

The two new copy-only labs, `json_id_precision_lab.mjs` and
`empty_loop_lab.mjs`, execute actual rendered source and detect
deliberately faulty variants. The first demonstrates loss of distinct
integer IDs when parsed as JavaScript numbers; the second uses fixed,
isolated browser DOM fixtures, including an expected-empty state with
and without its required message. The integration response exercise
uses a local synthetic HTTP server, not a real product API. None of
these results prove learner-project database persistence, live loading,
other browser engines, deployed hosting, or real student-device
behavior. The full repository/browser suite and the full offline-bundle
suite were not rerun in this integrated 304-case selection.

### Integrated learner workflows and recent regressions (2026-12-27 UTC, 12:02–12:20)

**Passed: 351/351 in one Chromium run (18.4 minutes)** on
[fb14635fc175c5d8b27a75f84a17cdb4f23a784e](https://github.com/MahmoudAlmodalal/Ai_agents/commit/fb14635fc175c5d8b27a75f84a17cdb4f23a784e).
No application sources changed during the run. The local production build
matched that exact source tree; the earlier build gate on the same tree
passed TypeScript, 470 unit tests, three payload guards, and 7,491 local
fragment checks across 197 built HTML pages.

Reproduce on the pinned source revision with standard installed Chromium:

```sh
npm ci
npx playwright install chromium
npm run verify:production
E2E_SERVER=production E2E_PORT=3200 npm run test:e2e -- \
  e2e/path e2e/home-code-reference-search.spec.ts e2e/topic-recovery.spec.ts \
  e2e/example-directory-code-filenames.spec.ts e2e/optional-code-path-search.spec.ts \
  e2e/training-code-reference.spec.ts e2e/readme-archive-index-guide.spec.ts \
  e2e/saved-card-mobile.spec.ts e2e/python-csv-null-contract.spec.ts \
  e2e/restore-id-history.spec.ts e2e/frontend-card-action.spec.ts \
  e2e/recovery-write-evidence.spec.ts e2e/release-csv-byte-proof.spec.ts \
  e2e/rubric-directory-finder.spec.ts e2e/copy-directory-scope.spec.ts \
  e2e/tools-copy-scope.spec.ts e2e/borrowhub-case-index.spec.ts \
  --fully-parallel --workers=2 --timeout=180000
```

This selection includes all 20 sequential learner-path spec files and the
code-discovery and recovery journeys, plus recent CSV, identifier-history,
card-event, recovery evidence, rubric, BorrowHub, and clipboard regressions.
Actual browser-local saved copies and extracted materials and personal
ZIPs are exercised where those specs specify them. The three clipboard
directory guards protect pending automatic writes **within their
respective pages**, not the OS clipboard or navigation between pages.
They use controlled synthetic clipboard responses; native download and
manual selection are tested separately. The course now has 289 authored
example headings and 11 interactive BorrowHub acceptance scenarios.

The observed run used Linux, Node.js 24.24.0, Playwright 1.64.1 and isolated
Chromium 158 with two workers and no retries. Expected unknown-address
404 tests logged Next.js NoFallbackError while their assertions passed.
This is a selected local production regression, not a full browser suite,
cross-browser certification, production deployment, real API/DB recovery
or student-device acceptance test. Do not add prior targeted counts to
this 351-case run.

### Recheck missing links on the production build

Build first, then run the focused browser journeys on an unused port:

```sh
npm run build
E2E_SERVER=production E2E_PORT=3200 npm run test:e2e -- e2e/topic-recovery.spec.ts e2e/prompt-link-recovery.spec.ts e2e/screen-scope-from-design.spec.ts
```

- An unknown lesson or prompt should return HTTP 404 **and** render a usable recovery page. A blank page with the right status is a failure. With JavaScript disabled, follow the actual index or catalog link and open a published item.
- A legacy URL should still open its intended destination. A correct fragment in the address bar is not enough for a jump within a lesson: check that the target heading is in the viewport after keyboard activation.
- The built-fragment script checks target IDs in emitted HTML; this browser run checks navigation. Neither proves offline availability. Use the offline suite with the browser's network disabled for that claim.

### Compare the initial reader and dashboard payload

Run a production build in each version using the same Node and dependencies, then run:

```sh
node scripts/measure-reader-build.cjs /path/to/baseline /path/to/candidate
```

Omit the directories to measure the current checkout. This lists the unique
initial JavaScript references in the emitted HTML for seven routes: the catalog
homepage, three representative core readers, the diagram lab, saved page, and dashboard. The table reports raw JS bytes, separately
gzip-compressed JS estimates, and the gzip size of the initial HTML (including
serialized page data). It does not measure time-to-interactive, the browser
cache, or later downloads such as the quick-preview reader, the Mermaid renderer, or the
dashboard ZIP builder.
Use the production browser tests to check quizzes, local storage, saved diagram
sources, and ZIP downloads after the ready dashboard disconnects.


For an automated regression check of **the current built output**:

```sh
npm run check:build
```

The payload portion has three narrow guards: known local-lab catalog prose
must not appear in the initial JS of the guarded core readers, saved page or
dashboard; the motion runtime marker must not appear in initial home JS;
known production-lesson prose must not appear in initial JS of the seven
measured routes. The guards deliberately inspect the referenced JS, not
deferred files or the authored text in the selected page's HTML. They are
regression signals for known module-loading mistakes, not an exhaustive
bundle audit or a target for loading time. The emitted table lets reviewers
compare sizes on the same toolchain, including any increase in HTML.
The fragment check is separate; it reports only local fragments for which
the destination HTML exists. Missing chunks or missing guarded HTML fail
the build-output check rather than produce a false pass.
