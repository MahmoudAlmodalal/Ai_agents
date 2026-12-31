import { authoredLabDataUrl } from './authoredLabFileSource';

export { PRODUCTION_INCIDENT_LAB_FILENAME, PRODUCTION_INCIDENT_LAB_ID, PRODUCTION_INCIDENT_LAB_RESOURCE } from './productionSupplement';

// Reconciliation, not live monitoring: independently supplied intake IDs
// and final outcome rows, all synthetic; the final cases test scope collisions.
export const PRODUCTION_INCIDENT_LAB_SOURCE = `# Training only. Synthetic observations, no files, API or live logs.
from collections import defaultdict


def check(condition, message):
    if not condition:
        raise AssertionError(message)


def summarize(intake, outcomes):
    ids = set(intake)
    check(len(ids) == len(intake), "intake must have unique IDs")
    observed = defaultdict(set)
    duplicates = outside = 0
    for attempt, status in outcomes:
        check(status in ("success", "failure"), "unknown outcome type")
        if attempt not in ids:
            outside += 1
            continue
        if status in observed[attempt]:
            duplicates += 1
        observed[attempt].add(status)

    # Identical outcomes are duplicates. Conflicting outcomes stay unknown.
    known = {key: next(iter(values)) for key, values in observed.items()
             if len(values) == 1}
    conflicts = sum(len(values) > 1 for values in observed.values())
    measured = len(known)
    failed = sum(value == "failure" for value in known.values())
    unknown = len(ids) - measured
    return (len(ids), len(outcomes), measured, failed,
            unknown, duplicates, outside, conflicts)


def percent(n, d):
    return f"{100 * n / d:.1f}%" if d else "N/A"


def report(label, intake, outcomes, expected):
    data = summarize(intake, outcomes)
    check(data == expected, f"{label}: {data} != {expected}")
    total, raw, measured, failed, unknown, dup, outside, conflicts = data
    coverage = percent(measured, total)
    failure_rate = percent(failed, measured)
    possible = (f"{percent(failed, total)}..{percent(failed + unknown, total)}"
                if total else "N/A")
    print(f"{label}: intake={total}; rows={raw}; measured={measured}; "
          f"failed={failed}; unknown={unknown}; duplicate={dup}; "
          f"outside={outside}; conflict={conflicts}")
    print(f"  coverage={coverage}; measured failure={failure_rate}; "
          f"all-outcome possible range={possible}")


ids = [f"RUN-{n:03}" for n in range(1, 101)]
report("partial", ids, [(key, "success") for key in ids[:60]],
       (100, 60, 60, 0, 40, 0, 0, 0))

same_count = [(key, "success") for key in ids[:98]]
same_count += [(ids[0], "success"), ("PREVIOUS-WINDOW", "success")]
report("equal raw count", ids, same_count, (100, 100, 98, 0, 2, 1, 1, 0))

conflicting = [(key, "success") for key in ids[:8]]
conflicting += [(ids[8], "failure"), (ids[8], "failure"),
                (ids[9], "success"), (ids[9], "failure")]
report("duplicates and conflict", ids[:10], conflicting,
       (10, 12, 9, 1, 1, 1, 0, 1))

report("empty window", [], [], (0, 0, 0, 0, 0, 0, 0, 0))

# Nonempty intake, but no trustworthy outcome is not an empty window.
report("no measured outcomes", ids[:4], [], (4, 0, 0, 0, 4, 0, 0, 0))
report("one measured failure", ids[:4], [(ids[0], "failure")],
       (4, 1, 1, 1, 3, 0, 0, 0))

# The denominator is supposed to come from independently unique intake IDs.
# Do not silently turn two uncertain intake records into one attempt.
try:
    summarize([ids[0], ids[0]], [(ids[0], "success")])
except AssertionError as error:
    check(str(error) == "intake must have unique IDs", "unexpected intake error")
    print("duplicate intake rejected: no denominator reported")
else:
    raise AssertionError("duplicate intake accepted")


# Ten independently known save operations. Two have a second network
# attempt after a failed attempt. Final outcomes come from a separate
# fictional confirmation log; never infer final success from a retry.
operations = [f"OP-{n:02}" for n in range(1, 11)]
attempts = [(key + "-A", key, "failure" if n < 2 else "success")
            for n, key in enumerate(operations)]
attempts += [(key + "-B", key, "success") for key in operations[:2]]
check(all(op in operations for _, op, _ in attempts), "attempt linkage")
report("network attempts", [key for key, _, _ in attempts],
       [(key, status) for key, _, status in attempts],
       (12, 12, 12, 2, 0, 0, 0, 0))

finals = [(key, "success") for key in operations]
report("final operations", operations, finals, (10, 10, 10, 0, 0, 0, 0, 0))
report("one final missing", operations, finals[1:], (10, 9, 9, 0, 1, 0, 0, 0))

# Independent synthetic example: short IDs can be reused, so the key
# includes the agreed window and operation. Both contexts are known here.
current = [("W2", "save", key) for key in ("A", "B", "C")]
mixed_scope = [
    (("W1", "save", "A"), "success"),
    (("W2", "read", "C"), "success"),
    (("W2", "save", "B"), "failure"),
]
# Weak join drops scope; it looks like complete coverage but is false.
report("unscoped join", [key[2] for key in current],
       [(key[2], status) for key, status in mixed_scope],
       (3, 3, 3, 1, 0, 0, 0, 0))
report("scoped join", current, mixed_scope, (3, 3, 1, 1, 2, 0, 2, 0))

# Another snapshot where actual matching outcomes for A and C are supplied.
completed_scope = mixed_scope + [(current[0], "success"), (current[2], "success")]
report("scoped with matching outcomes", current, completed_scope,
       (3, 5, 3, 1, 0, 0, 2, 0))

# Independent groups: same outcome definition, disjoint known intake IDs.
# A has complete coverage, B has many missing outcomes.
group_a = ["GROUP-A-01"]
group_b = [f"GROUP-B-{n:02}" for n in range(1, 100)]
outcomes_a = [(group_a[0], "failure")]
outcomes_b = [(key, "success") for key in group_b[:9]]
report("group A", group_a, outcomes_a, (1, 1, 1, 1, 0, 0, 0, 0))
report("group B", group_b, outcomes_b, (99, 9, 9, 0, 90, 0, 0, 0))
check(not set(group_a).intersection(group_b), "groups overlap")
intake = group_a + group_b
outcomes = outcomes_a + outcomes_b
report("combined groups", intake, outcomes, (100, 10, 10, 1, 90, 0, 0, 0))
a = summarize(group_a, outcomes_a)
b = summarize(group_b, outcomes_b)
combined = summarize(intake, outcomes)
# Both measured denominators are nonzero in this specific fixture.
mean_rates = (a[3] / a[2] + b[3] / b[2]) / 2
measured_rate = combined[3] / combined[2]
check(mean_rates == 0.5 and measured_rate == 0.1, "group rate aggregation")
print(f"mean of group rates={mean_rates:.1%}; combined measured failure={measured_rate:.1%}")

print("TRAINING ONLY: unknown outcomes remain unknown; no incident closed")
`;

export const PRODUCTION_INCIDENT_LAB_OUTPUT = `partial: intake=100; rows=60; measured=60; failed=0; unknown=40; duplicate=0; outside=0; conflict=0
  coverage=60.0%; measured failure=0.0%; all-outcome possible range=0.0%..40.0%
equal raw count: intake=100; rows=100; measured=98; failed=0; unknown=2; duplicate=1; outside=1; conflict=0
  coverage=98.0%; measured failure=0.0%; all-outcome possible range=0.0%..2.0%
duplicates and conflict: intake=10; rows=12; measured=9; failed=1; unknown=1; duplicate=1; outside=0; conflict=1
  coverage=90.0%; measured failure=11.1%; all-outcome possible range=10.0%..20.0%
empty window: intake=0; rows=0; measured=0; failed=0; unknown=0; duplicate=0; outside=0; conflict=0
  coverage=N/A; measured failure=N/A; all-outcome possible range=N/A
no measured outcomes: intake=4; rows=0; measured=0; failed=0; unknown=4; duplicate=0; outside=0; conflict=0
  coverage=0.0%; measured failure=N/A; all-outcome possible range=0.0%..100.0%
one measured failure: intake=4; rows=1; measured=1; failed=1; unknown=3; duplicate=0; outside=0; conflict=0
  coverage=25.0%; measured failure=100.0%; all-outcome possible range=25.0%..100.0%
duplicate intake rejected: no denominator reported
network attempts: intake=12; rows=12; measured=12; failed=2; unknown=0; duplicate=0; outside=0; conflict=0
  coverage=100.0%; measured failure=16.7%; all-outcome possible range=16.7%..16.7%
final operations: intake=10; rows=10; measured=10; failed=0; unknown=0; duplicate=0; outside=0; conflict=0
  coverage=100.0%; measured failure=0.0%; all-outcome possible range=0.0%..0.0%
one final missing: intake=10; rows=9; measured=9; failed=0; unknown=1; duplicate=0; outside=0; conflict=0
  coverage=90.0%; measured failure=0.0%; all-outcome possible range=0.0%..10.0%
unscoped join: intake=3; rows=3; measured=3; failed=1; unknown=0; duplicate=0; outside=0; conflict=0
  coverage=100.0%; measured failure=33.3%; all-outcome possible range=33.3%..33.3%
scoped join: intake=3; rows=3; measured=1; failed=1; unknown=2; duplicate=0; outside=2; conflict=0
  coverage=33.3%; measured failure=100.0%; all-outcome possible range=33.3%..100.0%
scoped with matching outcomes: intake=3; rows=5; measured=3; failed=1; unknown=0; duplicate=0; outside=2; conflict=0
  coverage=100.0%; measured failure=33.3%; all-outcome possible range=33.3%..33.3%
group A: intake=1; rows=1; measured=1; failed=1; unknown=0; duplicate=0; outside=0; conflict=0
  coverage=100.0%; measured failure=100.0%; all-outcome possible range=100.0%..100.0%
group B: intake=99; rows=9; measured=9; failed=0; unknown=90; duplicate=0; outside=0; conflict=0
  coverage=9.1%; measured failure=0.0%; all-outcome possible range=0.0%..90.9%
combined groups: intake=100; rows=10; measured=10; failed=1; unknown=90; duplicate=0; outside=0; conflict=0
  coverage=10.0%; measured failure=10.0%; all-outcome possible range=1.0%..91.0%
mean of group rates=50.0%; combined measured failure=10.0%
TRAINING ONLY: unknown outcomes remain unknown; no incident closed`;

export const PRODUCTION_INCIDENT_LAB_URL = authoredLabDataUrl(PRODUCTION_INCIDENT_LAB_SOURCE);
