import { authoredLabDataUrl } from './authoredLabFileSource';

export { PRODUCTION_DRAFT_LAB_FILENAME, PRODUCTION_DRAFT_LAB_ID, PRODUCTION_DRAFT_LAB_RESOURCE } from './productionSupplement';

// Hand-reviewed synthetic source facts, not a language-model response or NLP parser.
export const PRODUCTION_DRAFT_LAB_SOURCE = `# Training only: no model, API, real documents, database or writes.
import json
import math
from datetime import date

# Facts manually reviewed from three fictional notes, independently
# of the proposed drafts. Proposed IDs do not decide which note to read.
# NOTE-01: Submit report on June 15; prepare slides (no due date).
# NOTE-02: Slides may be due June 16 OR June 17; not decided.
# NOTE-03: Source could not be read (unknown, not "no date").
FACTS = {
    ("NOTE-01", "report"): ("confirmed", "2027-06-15"),
    ("NOTE-01", "slides"): ("unspecified", None),
    ("NOTE-02", "slides"): ("ambiguous", None),
    ("NOTE-03", "slides"): ("unreadable", None),
}


def valid_date(value):
    if value is None:
        return True
    if not isinstance(value, str):
        return False
    try:
        return date.fromisoformat(value).isoformat() == value
    except ValueError:
        return False


class ObjectPairs(list):
    # Distinguish a JSON object from a JSON array even before dict conversion.
    pass


class NonJsonConstant(ValueError):
    pass


def reject_constant(token):
    # Python's default decoder accepts non-standard NaN and infinities.
    raise NonJsonConstant(token)


def evaluate(raw, source_id, task_id):
    try:
        pairs = json.loads(raw, object_pairs_hook=ObjectPairs,
                           parse_constant=reject_constant)
    except (json.JSONDecodeError, NonJsonConstant):
        return ("FAIL", "NOT_RUN", "NOT_RUN")
    if not isinstance(pairs, ObjectPairs):
        return ("PASS", "FAIL", "NOT_RUN")
    keys = [key for key, _ in pairs]
    if len(keys) != len(set(keys)):
        return ("PASS", "FAIL", "NOT_RUN")
    draft = dict(pairs)
    if (set(draft) != {"sourceId", "taskId", "dueDate"}
            or not isinstance(draft["sourceId"], str)
            or not isinstance(draft["taskId"], str)
            or not valid_date(draft["dueDate"])):
        return ("PASS", "FAIL", "NOT_RUN")

    if (draft["sourceId"], draft["taskId"]) != (source_id, task_id):
        return ("PASS", "PASS", "WRONG_REFERENCE")
    state, reviewed_date = FACTS[(source_id, task_id)]
    proposed = draft["dueDate"]
    if state == "unreadable":
        return ("PASS", "PASS", "UNKNOWN_SOURCE")
    if state == "ambiguous":
        return ("PASS", "PASS", "UNRESOLVED" if proposed is None
                else "UNSUPPORTED_CHOICE")
    if state == "unspecified":
        return ("PASS", "PASS", "UNSPECIFIED" if proposed is None
                else "UNSUPPORTED_DATE")
    if proposed is None:
        return ("PASS", "PASS", "MISSING_CONFIRMED_DATE")
    return ("PASS", "PASS", "SUPPORTED" if proposed == reviewed_date
            else "UNSUPPORTED_DATE")


def proposal(source, task, due):
    return json.dumps({"sourceId": source, "taskId": task, "dueDate": due})


cases = [
    ("invalid JSON", "{", "NOTE-01", "slides",
     ("FAIL", "NOT_RUN", "NOT_RUN")),
    ("missing date key", '{"sourceId":"NOTE-01","taskId":"slides"}',
     "NOTE-01", "slides", ("PASS", "FAIL", "NOT_RUN")),
    ("text null", proposal("NOTE-01", "slides", "null"),
     "NOTE-01", "slides", ("PASS", "FAIL", "NOT_RUN")),
    ("impossible date", proposal("NOTE-01", "slides", "2027-04-31"),
     "NOTE-01", "slides", ("PASS", "FAIL", "NOT_RUN")),
    ("other task date", proposal("NOTE-01", "slides", "2027-06-15"),
     "NOTE-01", "slides", ("PASS", "PASS", "UNSUPPORTED_DATE")),
    ("wrong reference", proposal("NOTE-01", "report", "2027-06-15"),
     "NOTE-01", "slides", ("PASS", "PASS", "WRONG_REFERENCE")),
    ("no date stated", proposal("NOTE-01", "slides", None),
     "NOTE-01", "slides", ("PASS", "PASS", "UNSPECIFIED")),
    ("ambiguous choice", proposal("NOTE-02", "slides", "2027-06-17"),
     "NOTE-02", "slides", ("PASS", "PASS", "UNSUPPORTED_CHOICE")),
    ("ambiguous left blank", proposal("NOTE-02", "slides", None),
     "NOTE-02", "slides", ("PASS", "PASS", "UNRESOLVED")),
    ("source unreadable", proposal("NOTE-03", "slides", None),
     "NOTE-03", "slides", ("PASS", "PASS", "UNKNOWN_SOURCE")),
    ("confirmed omitted", proposal("NOTE-01", "report", None),
     "NOTE-01", "report", ("PASS", "PASS", "MISSING_CONFIRMED_DATE")),
    ("confirmed matches", proposal("NOTE-01", "report", "2027-06-15"),
     "NOTE-01", "report", ("PASS", "PASS", "SUPPORTED")),
    # JSON can be read, but this contract requires unique decoded keys.
    ("duplicate conflicting date",
     '{"sourceId":"NOTE-01","taskId":"report","dueDate":null,"dueDate":"2027-06-15"}',
     "NOTE-01", "report", ("PASS", "FAIL", "NOT_RUN")),
    ("duplicate equal date",
     '{"sourceId":"NOTE-01","taskId":"report","dueDate":"2027-06-15","dueDate":"2027-06-15"}',
     "NOTE-01", "report", ("PASS", "FAIL", "NOT_RUN")),
    ("duplicate escaped key",
     '{"sourceId":"NOTE-01","taskId":"report","dueDate":null,"due'
     + chr(92) + 'u0044ate":"2027-06-15"}',
     "NOTE-01", "report", ("PASS", "FAIL", "NOT_RUN")),
    ("array of pairs", json.dumps([["sourceId", "NOTE-01"],
     ["taskId", "report"], ["dueDate", "2027-06-15"]]),
     "NOTE-01", "report", ("PASS", "FAIL", "NOT_RUN")),
    ("duplicate with trailing garbage",
     '{"sourceId":"NOTE-01","sourceId":"NOTE-01"} extra',
     "NOTE-01", "report", ("FAIL", "NOT_RUN", "NOT_RUN")),
    ("raw NaN", '{"sourceId":"NOTE-01","taskId":"report","dueDate":NaN}',
     "NOTE-01", "report", ("FAIL", "NOT_RUN", "NOT_RUN")),
    ("raw Infinity", '{"sourceId":"NOTE-01","taskId":"report","dueDate":Infinity}',
     "NOTE-01", "report", ("FAIL", "NOT_RUN", "NOT_RUN")),
    ("raw negative Infinity", '{"sourceId":"NOTE-01","taskId":"report","dueDate":-Infinity}',
     "NOTE-01", "report", ("FAIL", "NOT_RUN", "NOT_RUN")),
    ("quoted NaN", proposal("NOTE-01", "report", "NaN"),
     "NOTE-01", "report", ("PASS", "FAIL", "NOT_RUN")),
    ("valid numeric exponent", '{"sourceId":"NOTE-01","taskId":"report","dueDate":1e400}',
     "NOTE-01", "report", ("PASS", "FAIL", "NOT_RUN")),
]

for label, raw, source, task, expected in cases:
    actual = evaluate(raw, source, task)
    if actual != expected:
        raise AssertionError(f"{label}: {actual} != {expected}")
    syntax, contract, evidence = actual
    print(f"{label}: JSON={syntax}; contract={contract}; evidence={evidence}")

# Observe the default parser's acceptance separately; it is NOT approval.
nan = json.loads("NaN")
positive = json.loads("Infinity")
negative = json.loads("-Infinity")
if not (math.isnan(nan) and positive == math.inf and negative == -math.inf):
    raise AssertionError("default parser fixture")
if json.loads("1e400") != math.inf:
    raise AssertionError("numeric exponent fixture")
print("default decoder accepts non-JSON constants; valid exponent may overflow")
print("REVIEW ONLY: 22 fixture checks; no model run or save performed")
`;

export const PRODUCTION_DRAFT_LAB_OUTPUT = `invalid JSON: JSON=FAIL; contract=NOT_RUN; evidence=NOT_RUN
missing date key: JSON=PASS; contract=FAIL; evidence=NOT_RUN
text null: JSON=PASS; contract=FAIL; evidence=NOT_RUN
impossible date: JSON=PASS; contract=FAIL; evidence=NOT_RUN
other task date: JSON=PASS; contract=PASS; evidence=UNSUPPORTED_DATE
wrong reference: JSON=PASS; contract=PASS; evidence=WRONG_REFERENCE
no date stated: JSON=PASS; contract=PASS; evidence=UNSPECIFIED
ambiguous choice: JSON=PASS; contract=PASS; evidence=UNSUPPORTED_CHOICE
ambiguous left blank: JSON=PASS; contract=PASS; evidence=UNRESOLVED
source unreadable: JSON=PASS; contract=PASS; evidence=UNKNOWN_SOURCE
confirmed omitted: JSON=PASS; contract=PASS; evidence=MISSING_CONFIRMED_DATE
confirmed matches: JSON=PASS; contract=PASS; evidence=SUPPORTED
duplicate conflicting date: JSON=PASS; contract=FAIL; evidence=NOT_RUN
duplicate equal date: JSON=PASS; contract=FAIL; evidence=NOT_RUN
duplicate escaped key: JSON=PASS; contract=FAIL; evidence=NOT_RUN
array of pairs: JSON=PASS; contract=FAIL; evidence=NOT_RUN
duplicate with trailing garbage: JSON=FAIL; contract=NOT_RUN; evidence=NOT_RUN
raw NaN: JSON=FAIL; contract=NOT_RUN; evidence=NOT_RUN
raw Infinity: JSON=FAIL; contract=NOT_RUN; evidence=NOT_RUN
raw negative Infinity: JSON=FAIL; contract=NOT_RUN; evidence=NOT_RUN
quoted NaN: JSON=PASS; contract=FAIL; evidence=NOT_RUN
valid numeric exponent: JSON=PASS; contract=FAIL; evidence=NOT_RUN
default decoder accepts non-JSON constants; valid exponent may overflow
REVIEW ONLY: 22 fixture checks; no model run or save performed`;

export const PRODUCTION_DRAFT_LAB_URL = authoredLabDataUrl(PRODUCTION_DRAFT_LAB_SOURCE);
