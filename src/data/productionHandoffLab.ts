import { authoredLabDataUrl } from './authoredLabFileSource';

export { PRODUCTION_HANDOFF_LAB_FILENAME, PRODUCTION_HANDOFF_LAB_ID, PRODUCTION_HANDOFF_LAB_RESOURCE } from './productionSupplement';

// Actual ZIP reads and hashes; deliberately synthetic reports that cannot
// attest to project execution. No arbitrary paths or files are opened.
export const PRODUCTION_HANDOFF_LAB_SOURCE = `# Training only: 15 in-memory ZIP bundles, no personal data or project files.
import hashlib
import io
import json
import zipfile

EXPECTED_REVISION = "build-B-training"
EXPECTED_CASE = "SAVE-04"
EXPECTED_RUN = "RUN-07"
EXPECTED_ENV = "staging-fixture"
MEMBER = "evidence.json"
SYNTHETIC_SCOPE = "synthetic training, project execution NOT_RUN"


def check(condition, message):
    if not condition:
        raise AssertionError(message)


def fixture(revision, case, declared, run=EXPECTED_RUN, environment=EXPECTED_ENV):
    # This is a made-up report, not output from a real test.
    return json.dumps({
        "revision": revision, "case": case, "declared": declared,
        "runId": run, "environment": environment,
        "scope": SYNTHETIC_SCOPE,
    }, sort_keys=True).encode("utf-8")


def fingerprint(data):
    return hashlib.sha256(data).hexdigest()


def make_bundle(report):
    stream = io.BytesIO()
    with zipfile.ZipFile(stream, "w", zipfile.ZIP_DEFLATED) as bundle:
        # Only our own known member is written; no external file input.
        bundle.writestr("README.txt", "Synthetic evidence exercise")
        if report is not None:
            bundle.writestr(MEMBER, report)
    return stream.getvalue()


def verify(bundle_bytes, reference_digest):
    with zipfile.ZipFile(io.BytesIO(bundle_bytes)) as bundle:
        # Read one exact expected member, never extract arbitrary paths.
        if bundle.namelist().count(MEMBER) != 1:
            return ("MISSING_OR_NONUNIQUE", "NOT_RUN", "NOT_REVIEWED")
        received = bundle.read(MEMBER)
    if reference_digest is None:
        return ("UNVERIFIED", "NOT_RUN", "NOT_REVIEWED")
    if fingerprint(received) != reference_digest:
        return ("MISMATCH", "NOT_RUN", "NOT_REVIEWED")

    try:
        text = received.decode("utf-8")
    except UnicodeDecodeError:
        return ("MATCH", "INVALID_ENCODING", "NOT_REVIEWED")
    try:
        report = json.loads(text)
    except json.JSONDecodeError:
        return ("MATCH", "INVALID_JSON", "NOT_REVIEWED")
    required = {"revision", "case", "declared", "runId", "environment", "scope"}
    if not isinstance(report, dict) or set(report) != required:
        return ("MATCH", "INVALID_CONTRACT", "NOT_REVIEWED")
    if not all(isinstance(report[key], str) for key in required):
        return ("MATCH", "INVALID_CONTRACT", "NOT_REVIEWED")
    if report["scope"] != SYNTHETIC_SCOPE or report["declared"] not in ("PASS", "FAIL", "NOT_RUN"):
        return ("MATCH", "INVALID_CONTRACT", "NOT_REVIEWED")
    if report["revision"] != EXPECTED_REVISION:
        return ("MATCH", "WRONG_REVISION", "NOT_REVIEWED")
    if report["case"] != EXPECTED_CASE:
        return ("MATCH", "WRONG_CASE", "NOT_REVIEWED")
    if report["runId"] != EXPECTED_RUN:
        return ("MATCH", "WRONG_RUN", "NOT_REVIEWED")
    if report["environment"] != EXPECTED_ENV:
        return ("MATCH", "WRONG_ENVIRONMENT", "NOT_REVIEWED")
    # Even a report labeled PASS is a declared result, not execution evidence
    # just because the bytes and labels match this synthetic reference.
    return ("MATCH", "MATCH", "DECLARED_" + report["declared"])


current_pass = fixture(EXPECTED_REVISION, EXPECTED_CASE, "PASS")
old_pass = fixture("build-A-training", EXPECTED_CASE, "PASS")
wrong_case = fixture(EXPECTED_REVISION, "SAVE-01", "PASS")
other_run = fixture(EXPECTED_REVISION, EXPECTED_CASE, "PASS", run="RUN-06")
other_environment = fixture(EXPECTED_REVISION, EXPECTED_CASE, "PASS",
                            environment="local-fixture")
not_run = fixture(EXPECTED_REVISION, EXPECTED_CASE, "NOT_RUN")
declared_fail = fixture(EXPECTED_REVISION, EXPECTED_CASE, "FAIL")
bad_encoding = bytes([255])
bad_json = b"{"
missing_environment = json.loads(current_pass)
del missing_environment["environment"]
missing_environment = json.dumps(missing_environment).encode("utf-8")
bad_status = fixture(EXPECTED_REVISION, EXPECTED_CASE, "GREEN")
bad_scope = json.loads(current_pass)
bad_scope["scope"] = "project executed"
bad_scope = json.dumps(bad_scope).encode("utf-8")

# The reference fingerprint represents the agreed source bytes before
# packaging. In this lab both source and delivered copy are synthetic.
cases = [
    ("missing member", None, current_pass,
     ("MISSING_OR_NONUNIQUE", "NOT_RUN", "NOT_REVIEWED")),
    ("missing reference", current_pass, None,
     ("UNVERIFIED", "NOT_RUN", "NOT_REVIEWED")),
    ("changed bytes", current_pass + b" ", current_pass,
     ("MISMATCH", "NOT_RUN", "NOT_REVIEWED")),
    ("old revision", old_pass, old_pass,
     ("MATCH", "WRONG_REVISION", "NOT_REVIEWED")),
    ("wrong case", wrong_case, wrong_case,
     ("MATCH", "WRONG_CASE", "NOT_REVIEWED")),
    ("wrong run", other_run, other_run,
     ("MATCH", "WRONG_RUN", "NOT_REVIEWED")),
    ("wrong environment", other_environment, other_environment,
     ("MATCH", "WRONG_ENVIRONMENT", "NOT_REVIEWED")),
    ("matched invalid encoding", bad_encoding, bad_encoding,
     ("MATCH", "INVALID_ENCODING", "NOT_REVIEWED")),
    ("matched invalid JSON", bad_json, bad_json,
     ("MATCH", "INVALID_JSON", "NOT_REVIEWED")),
    ("matched missing environment", missing_environment, missing_environment,
     ("MATCH", "INVALID_CONTRACT", "NOT_REVIEWED")),
    ("matched unknown status", bad_status, bad_status,
     ("MATCH", "INVALID_CONTRACT", "NOT_REVIEWED")),
    ("matched unsupported scope", bad_scope, bad_scope,
     ("MATCH", "INVALID_CONTRACT", "NOT_REVIEWED")),
    ("not run", not_run, not_run,
     ("MATCH", "MATCH", "DECLARED_NOT_RUN")),
    ("reported fail", declared_fail, declared_fail,
     ("MATCH", "MATCH", "DECLARED_FAIL")),
    ("reported pass", current_pass, current_pass,
     ("MATCH", "MATCH", "DECLARED_PASS")),
]

for label, received, source, expected in cases:
    digest = fingerprint(source) if source is not None else None
    actual = verify(make_bundle(received), digest)
    check(actual == expected, f"{label}: {actual} != {expected}")
    file_state, reference_state, declared_state = actual
    print(f"{label}: file={file_state}; reference={reference_state}; "
          f"result={declared_state}")

print("TRAINING ONLY: byte checks ran; project test/demo/acceptance NOT_RUN")
`;

export const PRODUCTION_HANDOFF_LAB_OUTPUT = `missing member: file=MISSING_OR_NONUNIQUE; reference=NOT_RUN; result=NOT_REVIEWED
missing reference: file=UNVERIFIED; reference=NOT_RUN; result=NOT_REVIEWED
changed bytes: file=MISMATCH; reference=NOT_RUN; result=NOT_REVIEWED
old revision: file=MATCH; reference=WRONG_REVISION; result=NOT_REVIEWED
wrong case: file=MATCH; reference=WRONG_CASE; result=NOT_REVIEWED
wrong run: file=MATCH; reference=WRONG_RUN; result=NOT_REVIEWED
wrong environment: file=MATCH; reference=WRONG_ENVIRONMENT; result=NOT_REVIEWED
matched invalid encoding: file=MATCH; reference=INVALID_ENCODING; result=NOT_REVIEWED
matched invalid JSON: file=MATCH; reference=INVALID_JSON; result=NOT_REVIEWED
matched missing environment: file=MATCH; reference=INVALID_CONTRACT; result=NOT_REVIEWED
matched unknown status: file=MATCH; reference=INVALID_CONTRACT; result=NOT_REVIEWED
matched unsupported scope: file=MATCH; reference=INVALID_CONTRACT; result=NOT_REVIEWED
not run: file=MATCH; reference=MATCH; result=DECLARED_NOT_RUN
reported fail: file=MATCH; reference=MATCH; result=DECLARED_FAIL
reported pass: file=MATCH; reference=MATCH; result=DECLARED_PASS
TRAINING ONLY: byte checks ran; project test/demo/acceptance NOT_RUN`;

export const PRODUCTION_HANDOFF_LAB_URL = authoredLabDataUrl(PRODUCTION_HANDOFF_LAB_SOURCE);
