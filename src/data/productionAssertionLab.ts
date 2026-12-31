import { authoredLabDataUrl } from './authoredLabFileSource';

export { PRODUCTION_ASSERTION_LAB_FILENAME, PRODUCTION_ASSERTION_LAB_ID, PRODUCTION_ASSERTION_LAB_RESOURCE } from './productionSupplement';

// A real unittest runner with fifteen separate synthetic read-result cases.
// The enclosing exercise succeeds only if the intentionally failing tests fail.
export const PRODUCTION_ASSERTION_LAB_SOURCE = `# Synthetic read-result exercise. No API, database, files or network.
import unittest

EXPECTED_ID = "HW-LOCAL-41"
EXPECTED_TITLE = "Read chapter"


def run_case(label, observed, strict, skip_missing=False, read_error=False):
    reached = {"presence": 0, "title": 0}

    class SaveEvidence(unittest.TestCase):
        def test_saved_record(self):
            if read_error:
                # Simulated failure to obtain a read result, not an I/O call.
                raise ConnectionError("synthetic read unavailable")
            if strict:
                reached["presence"] += 1
                self.assertIn(EXPECTED_ID, observed)
            # Bad test: when the record is absent, the whole check is skipped.
            elif EXPECTED_ID not in observed:
                if skip_missing:
                    self.skipTest("synthetic record not available")
                return

            reached["title"] += 1
            self.assertEqual(observed[EXPECTED_ID], EXPECTED_TITLE)

    result = unittest.TestResult()
    SaveEvidence("test_saved_record").run(result)
    success = result.wasSuccessful()
    outcome = (success, result.testsRun, len(result.failures),
               len(result.errors), len(result.skipped),
               reached["presence"], reached["title"])
    print(f"{label}: {'PASS' if success else 'FAIL'}; "
          f"tests={result.testsRun}; failures={len(result.failures)}; "
          f"errors={len(result.errors)}; skipped={len(result.skipped)}; "
          f"presence={reached['presence']}; title={reached['title']}")
    return outcome


# Same missing read result for the first two tests.
missing = {}
false_green = run_case("conditional / missing", missing, False)
missing_strict = run_case("required / missing", missing, True)
wrong_title = run_case("required / wrong title",
                       {EXPECTED_ID: "Wrong chapter"}, True)
matching = run_case("required / matching",
                    {EXPECTED_ID: EXPECTED_TITLE}, True)
explicit_skip = run_case("explicit skip / missing", missing, False,
                         skip_missing=True)
read_unavailable = run_case("read error / unmeasured", {}, True,
                            read_error=True)

expected = [
    (True, 1, 0, 0, 0, 0, 0),
    (False, 1, 1, 0, 0, 1, 0),
    (False, 1, 1, 0, 0, 1, 1),
    (True, 1, 0, 0, 0, 1, 1),
    (True, 1, 0, 0, 1, 0, 0),
    (False, 1, 0, 1, 0, 0, 0),
]
if [false_green, missing_strict, wrong_title, matching,
    explicit_skip, read_unavailable] != expected:
    raise AssertionError("The training outcomes did not match the plan")
# A known defect may be explicitly marked; the label is not approval.
def run_marked_title(label, observed_title, error_at=None):
    reached = {"title": 0}

    class KnownTitleDefect(unittest.TestCase):
        def setUp(self):
            if error_at == "setup":
                raise ConnectionError("synthetic setup unavailable")

        @unittest.expectedFailure
        def test_title(self):
            if error_at == "body":
                raise ConnectionError("synthetic body read unavailable")
            reached["title"] += 1
            self.assertEqual(observed_title, EXPECTED_TITLE)

        def tearDown(self):
            if error_at == "teardown":
                raise RuntimeError("synthetic teardown unavailable")

    result = unittest.TestResult()
    KnownTitleDefect("test_title").run(result)
    success = result.wasSuccessful()
    outcome = (success, result.testsRun, len(result.failures),
               len(result.errors), len(result.skipped),
               len(result.expectedFailures), len(result.unexpectedSuccesses),
               reached["title"])
    print(f"{label}: {'PASS' if success else 'FAIL'}; "
          f"tests={result.testsRun}; failures={len(result.failures)}; "
          f"errors={len(result.errors)}; skipped={len(result.skipped)}; "
          f"expectedFailures={len(result.expectedFailures)}; "
          f"unexpectedSuccesses={len(result.unexpectedSuccesses)}; "
          f"title={reached['title']}")
    return outcome


marked_wrong = run_marked_title("marked / wrong title", "Wrong chapter")
marked_fixed = run_marked_title("marked / matching", EXPECTED_TITLE)
if [marked_wrong, marked_fixed] != [
    (True, 1, 0, 0, 0, 1, 0, 1),
    (False, 1, 0, 0, 0, 0, 1, 1),
]:
    raise AssertionError("The marked outcomes did not match the plan")
# The same marker does not give the same outcome at each lifecycle stage.
body_error = run_marked_title("marked / body read error", None, "body")
setup_error = run_marked_title("marked / setup error", None, "setup")
teardown_error = run_marked_title("marked / teardown error", EXPECTED_TITLE, "teardown")
if [body_error, setup_error, teardown_error] != [
    (True, 1, 0, 0, 0, 1, 0, 0),
    (False, 1, 0, 1, 0, 0, 0, 0),
    (False, 1, 0, 1, 0, 0, 0, 1),
]:
    raise AssertionError("The lifecycle outcomes did not match the plan")
# The required IDs come from an independent training plan, not the loop input.
REQUIRED = ("A", "B", "C")
TITLES = {"A": "Read chapter", "B": "Submit work", "C": "Review notes"}


def run_subtests(label, selected_ids, observed, skip_missing=False):
    visited, title_reached, passed = [], [], []

    class BatchEvidence(unittest.TestCase):
        def test_titles(self):
            for item_id in selected_ids:
                with self.subTest(record=item_id):
                    visited.append(item_id)
                    if skip_missing and item_id not in observed:
                        self.skipTest("synthetic batch row unavailable")
                    self.assertIn(item_id, observed)
                    title_reached.append(item_id)
                    self.assertEqual(observed[item_id], TITLES[item_id])
                    passed.append(item_id)

    result = unittest.TestResult()
    BatchEvidence("test_titles").run(result)
    success = result.wasSuccessful()
    not_visited = [item for item in REQUIRED if item not in visited]
    outcome = (success, result.testsRun, len(result.failures),
               len(result.errors), len(result.skipped), visited,
               title_reached, passed, not_visited)
    def names(items):
        return ",".join(items) or "-"
    print(f"{label}: {'PASS' if success else 'FAIL'}; "
          f"tests={result.testsRun}; failures={len(result.failures)}; "
          f"errors={len(result.errors)}; skipped={len(result.skipped)}; "
          f"visited={names(visited)}; title={names(title_reached)}; "
          f"passed={names(passed)}; notVisited={names(not_visited)}")
    return outcome


mixed = run_subtests("subtests / mixed", REQUIRED,
                     {"A": "Wrong chapter", "B": TITLES["B"]})
some_skipped = run_subtests("subtests / skip", REQUIRED,
                            {"A": TITLES["A"], "B": TITLES["B"]}, True)
# These two green results do NOT cover the three required IDs.
empty_batch = run_subtests("subtests / empty", (), {})
subset = run_subtests("subtests / subset", ("B",), {"B": TITLES["B"]})
if [mixed, some_skipped, empty_batch, subset] != [
    (False, 1, 2, 0, 0, ["A", "B", "C"], ["A", "B"], ["B"], []),
    (True, 1, 0, 0, 1, ["A", "B", "C"], ["A", "B"], ["A", "B"], []),
    (True, 1, 0, 0, 0, [], [], [], ["A", "B", "C"]),
    (True, 1, 0, 0, 0, ["B"], ["B"], ["B"], ["A", "C"]),
]:
    raise AssertionError("The subtest outcomes did not match the plan")

print("TRAINING CHECKS OK (planned failures, skip, error and marked results; not a project pass)")
`;

export const PRODUCTION_ASSERTION_LAB_OUTPUT = `conditional / missing: PASS; tests=1; failures=0; errors=0; skipped=0; presence=0; title=0
required / missing: FAIL; tests=1; failures=1; errors=0; skipped=0; presence=1; title=0
required / wrong title: FAIL; tests=1; failures=1; errors=0; skipped=0; presence=1; title=1
required / matching: PASS; tests=1; failures=0; errors=0; skipped=0; presence=1; title=1
explicit skip / missing: PASS; tests=1; failures=0; errors=0; skipped=1; presence=0; title=0
read error / unmeasured: FAIL; tests=1; failures=0; errors=1; skipped=0; presence=0; title=0
marked / wrong title: PASS; tests=1; failures=0; errors=0; skipped=0; expectedFailures=1; unexpectedSuccesses=0; title=1
marked / matching: FAIL; tests=1; failures=0; errors=0; skipped=0; expectedFailures=0; unexpectedSuccesses=1; title=1
marked / body read error: PASS; tests=1; failures=0; errors=0; skipped=0; expectedFailures=1; unexpectedSuccesses=0; title=0
marked / setup error: FAIL; tests=1; failures=0; errors=1; skipped=0; expectedFailures=0; unexpectedSuccesses=0; title=0
marked / teardown error: FAIL; tests=1; failures=0; errors=1; skipped=0; expectedFailures=0; unexpectedSuccesses=0; title=1
subtests / mixed: FAIL; tests=1; failures=2; errors=0; skipped=0; visited=A,B,C; title=A,B; passed=B; notVisited=-
subtests / skip: PASS; tests=1; failures=0; errors=0; skipped=1; visited=A,B,C; title=A,B; passed=A,B; notVisited=-
subtests / empty: PASS; tests=1; failures=0; errors=0; skipped=0; visited=-; title=-; passed=-; notVisited=A,B,C
subtests / subset: PASS; tests=1; failures=0; errors=0; skipped=0; visited=B; title=B; passed=B; notVisited=A,C
TRAINING CHECKS OK (planned failures, skip, error and marked results; not a project pass)`;

export const PRODUCTION_ASSERTION_LAB_URL = authoredLabDataUrl(PRODUCTION_ASSERTION_LAB_SOURCE);
