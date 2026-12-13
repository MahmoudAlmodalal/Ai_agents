# Verification of the sequential project path

The current behavioral suite is Playwright under `e2e/`. The original four-tier source-text harness has been retired: file existence, copied search implementations, fixed lecture counts and a pending-lecture page do not establish working student journeys. Its historical implementation remains in Git.

## Commands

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

After `npm run build`, run `python3 scripts/check_built_fragments.py` to catch internal jump links that point to an ID missing from the destination HTML. This checks destinations present in the build, not external links, redirects without an HTML destination, or browser behavior on click.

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
initial JavaScript references in the emitted HTML for the catalog homepage, a
lesson with a diagram, one without, the saved page, and the dashboard. The table reports raw JS bytes, separately
gzip-compressed JS estimates, and the gzip size of the initial HTML (including
serialized page data). It does not measure time-to-interactive, the browser
cache, or later downloads such as the quick-preview reader, the Mermaid renderer, or the
dashboard ZIP builder.
Use the production browser tests to check quizzes, local storage, saved diagram
sources, and ZIP downloads after the ready dashboard disconnects.
