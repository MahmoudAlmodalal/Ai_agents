import { authoredLabDataUrl } from './authoredLabFileSource';

export { PRODUCTION_CLEAN_START_LAB_FILENAME, PRODUCTION_CLEAN_START_LAB_ID, PRODUCTION_CLEAN_START_LAB_RESOURCE } from './productionSupplement';

// A tiny CLI fixture, six independently created temporary directories and
// three authored guide variants. No project files, dependencies or network.
export const PRODUCTION_CLEAN_START_LAB_SOURCE = `# All generated files stay inside a newly created TemporaryDirectory.
import json
import subprocess
import sys
from pathlib import Path
from tempfile import TemporaryDirectory

APP = '''import json
import sys
from pathlib import Path

config = Path("demo.json")
if not config.is_file():
    print("SETUP_BLOCKED: demo.json missing in working directory")
    sys.exit(2)

record = json.loads(config.read_text(encoding="utf-8"))
target = Path("saved.json")
if sys.argv[1] == "save":
    target.write_text(json.dumps(record), encoding="utf-8")
    print("SAVE_OK", record["id"], record["title"])
elif sys.argv[1] == "read":
    if not target.is_file():
        print("READ_BLOCKED: saved.json missing")
        sys.exit(4)
    saved = json.loads(target.read_text(encoding="utf-8"))
    print("READ_OK", saved["id"], saved["title"])
else:
    sys.exit(3)
'''

RECORD = {"id": "HW-LOCAL-41", "title": "Read chapter"}
OLD_GUIDE = {"revision": "guide-v1", "steps": [
    {"cwd": ".", "argv": ["web/app.py", "save"]},
    {"cwd": ".", "argv": ["web/app.py", "read"]},
]}
NEW_GUIDE = {"revision": "guide-v2", "steps": [
    {"cwd": "web", "argv": ["app.py", "save"]},
    {"cwd": "web", "argv": ["app.py", "read"]},
]}
READ_ONLY_GUIDE = {"revision": "guide-read-only", "steps": [
    {"cwd": "web", "argv": ["app.py", "read"]},
]}


def check(condition, message):
    if not condition:
        raise AssertionError(message)


def create_fixture(root, guide):
    (root / "web").mkdir(parents=True)
    (root / "web/app.py").write_text(APP, encoding="utf-8")
    (root / "web/demo.json").write_text(json.dumps(RECORD), encoding="utf-8")
    (root / "guide.json").write_text(json.dumps(guide), encoding="utf-8")


def execute(root, step):
    # Only run our four fixed synthetic actions, never an arbitrary command.
    allowed = [
        (".", ["web/app.py", "save"]), (".", ["web/app.py", "read"]),
        ("web", ["app.py", "save"]), ("web", ["app.py", "read"]),
    ]
    check((step["cwd"], step["argv"]) in allowed, "unexpected guide step")
    return subprocess.run(
        [sys.executable, "-I", "-B", *step["argv"]],
        cwd=root / step["cwd"], capture_output=True, text=True, timeout=10,
    )


def run_steps(root, steps):
    observations = []
    for step in steps:
        result = execute(root, step)
        observations.append((result.returncode, result.stdout.strip()))
        check(not result.stderr, "unexpected stderr")
        if result.returncode != 0:
            break
    return observations


def run_guide(root):
    guide = json.loads((root / "guide.json").read_text(encoding="utf-8"))
    return guide["revision"], run_steps(root, guide["steps"])


with TemporaryDirectory(prefix="clean-guide-lab-") as scratch:
    a, b = Path(scratch) / "A", Path(scratch) / "B"
    create_fixture(a, OLD_GUIDE)
    create_fixture(b, NEW_GUIDE)
    for name in ["web/app.py", "web/demo.json"]:
        check((a / name).read_bytes() == (b / name).read_bytes(), name)
    check(not (a / "web/saved.json").exists(), "A not clean")
    check(not (b / "web/saved.json").exists(), "B not clean")
    print("same app and synthetic input; separate empty output folders")

    revision, first = run_guide(a)
    check(revision == "guide-v1" and first == [
        (2, "SETUP_BLOCKED: demo.json missing in working directory")
    ], "initial guide failed differently")
    check(not (a / "saved.json").exists()
          and not (a / "web/saved.json").exists(), "unexpected save")
    print("A / guide-v1: exit=2; setup blocked; save/read NOT_RUN")

    # Same folder; a private hint provides the missing working directory.
    assisted = run_steps(a, NEW_GUIDE["steps"])
    expected = [(0, "SAVE_OK HW-LOCAL-41 Read chapter"),
                (0, "READ_OK HW-LOCAL-41 Read chapter")]
    check(assisted == expected, "assisted run")
    check(json.loads((a / "web/saved.json").read_text()) == RECORD, "A read")
    print("A / guide-v1 + hint: save/read OK; assisted")

    # B has its own copy of only the authored fixture and corrected guide.
    check(not (b / "web/saved.json").exists(), "B reused data")
    revision, replay = run_guide(b)
    check(revision == "guide-v2" and replay == expected, "guide replay")
    check(json.loads((b / "web/saved.json").read_text()) == RECORD, "B read")
    print("B / guide-v2 only: save/read OK in separate processes")
    print("B / record: HW-LOCAL-41 | Read chapter")

    # A separate pair with the same incomplete read-only guide.
    c, d = Path(scratch) / "C", Path(scratch) / "D"
    create_fixture(c, READ_ONLY_GUIDE)
    create_fixture(d, READ_ONLY_GUIDE)
    for name in ["web/app.py", "web/demo.json", "guide.json"]:
        check((c / name).read_bytes() == (d / name).read_bytes(), name)
    check(not (c / "web/saved.json").exists()
          and not (d / "web/saved.json").exists(), "C/D not clean initially")

    prior_save = run_steps(c, NEW_GUIDE["steps"][:1])
    check(prior_save == expected[:1], "C prior save")
    previous_bytes = (c / "web/saved.json").read_bytes()
    check(json.loads(previous_bytes) == RECORD, "C prior record")
    revision, warm_read = run_guide(c)
    check(revision == "guide-read-only" and warm_read == expected[1:],
          "C guide must only read")
    check((c / "web/saved.json").read_bytes() == previous_bytes,
          "C previous output changed")
    print("C / prior separate save: OK")
    print("C / guide-read-only: read OK; no save step in this guide")

    check(not (d / "web/saved.json").exists(), "D reused data")
    revision, clean_read = run_guide(d)
    check(revision == "guide-read-only" and clean_read == [
        (4, "READ_BLOCKED: saved.json missing")
    ], "D clean read should be blocked")
    check(not (d / "web/saved.json").exists(), "D unexpected output")
    print("D / same guide-read-only: exit=4; read blocked; save NOT_RUN")

    # E has the same flawed root-relative guide as A, but an extra copy
    # of the synthetic config hides the missing working directory.
    e = Path(scratch) / "E"
    create_fixture(e, OLD_GUIDE)
    (e / "demo.json").write_bytes((e / "web/demo.json").read_bytes())
    check(not (e / "saved.json").exists()
          and not (e / "web/saved.json").exists(), "E not clean")
    revision, masked = run_guide(e)
    check(revision == "guide-v1" and masked == expected, "E masked run")
    check(json.loads((e / "saved.json").read_text()) == RECORD, "E root record")
    check(not (e / "web/saved.json").exists(), "E wrong output path")
    print("E / guide-v1 + extra root config: save/read OK; same record")
    print("E / root saved.json exists; web/saved.json missing")
    # Check the expected location with a separate read-only process.
    intended = run_steps(e, READ_ONLY_GUIDE["steps"])
    check(intended == [(4, "READ_BLOCKED: saved.json missing")],
          "E intended read must fail")
    check(not (e / "web/saved.json").exists(), "E read wrote output")
    print("E / read from web: exit=4; expected output NOT CREATED")

    # F is clean and the corrected guide runs, but its synthetic input
    # differs from the independently agreed RECORD, despite the same ID.
    f = Path(scratch) / "F"
    create_fixture(f, NEW_GUIDE)
    stale_record = {**RECORD, "title": "Old chapter"}
    (f / "web/demo.json").write_text(json.dumps(stale_record), encoding="utf-8")
    for name in ["web/app.py", "guide.json"]:
        check((f / name).read_bytes() == (b / name).read_bytes(), name)
    check((f / "web/demo.json").read_bytes() != (b / "web/demo.json").read_bytes(),
          "F input differs from the agreed fixture")
    check(not (f / "web/saved.json").exists(), "F not clean")
    revision, other_input = run_guide(f)
    check(revision == "guide-v2" and other_input == [
        (0, "SAVE_OK HW-LOCAL-41 Old chapter"),
        (0, "READ_OK HW-LOCAL-41 Old chapter")
    ], "F other input")
    output = json.loads((f / "web/saved.json").read_text())
    check(output == stale_record and output["id"] == RECORD["id"]
          and output["title"] != RECORD["title"], "F record comparison")
    print("F / clean guide-v2: save/read OK in expected path")
    print("F / expected: HW-LOCAL-41 | Read chapter")
    print("F / observed: HW-LOCAL-41 | Old chapter; INPUT_MISMATCH")

print("TRAINING ONLY: temporary fixtures cleaned; no human handoff tested")
`;

export const PRODUCTION_CLEAN_START_LAB_OUTPUT = `same app and synthetic input; separate empty output folders
A / guide-v1: exit=2; setup blocked; save/read NOT_RUN
A / guide-v1 + hint: save/read OK; assisted
B / guide-v2 only: save/read OK in separate processes
B / record: HW-LOCAL-41 | Read chapter
C / prior separate save: OK
C / guide-read-only: read OK; no save step in this guide
D / same guide-read-only: exit=4; read blocked; save NOT_RUN
E / guide-v1 + extra root config: save/read OK; same record
E / root saved.json exists; web/saved.json missing
E / read from web: exit=4; expected output NOT CREATED
F / clean guide-v2: save/read OK in expected path
F / expected: HW-LOCAL-41 | Read chapter
F / observed: HW-LOCAL-41 | Old chapter; INPUT_MISMATCH
TRAINING ONLY: temporary fixtures cleaned; no human handoff tested`;

export const PRODUCTION_CLEAN_START_LAB_URL = authoredLabDataUrl(PRODUCTION_CLEAN_START_LAB_SOURCE);
