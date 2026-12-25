import { authoredLabDataUrl } from './authoredLabFileSource';

export { PRODUCTION_ROLLBACK_LAB_FILENAME, PRODUCTION_ROLLBACK_LAB_ID, PRODUCTION_ROLLBACK_LAB_RESOURCE } from './productionSupplement';

// Three independent, synthetic in-memory databases. Never open a real DB.
export const PRODUCTION_ROLLBACK_LAB_SOURCE = `# SQLite training only. Three separate in-memory databases.
import sqlite3
from contextlib import closing

ROW = "HW-72"
OLD = "2027-06-10"
NEW = "2027-06-12"


def check(condition, message):
    if not condition:
        raise AssertionError(message)


def seed(db):
    with db:
        db.execute("CREATE TABLE assignment (id TEXT PRIMARY KEY, due_on TEXT)")
        db.execute("INSERT INTO assignment VALUES (?, ?)", (ROW, OLD))


def old_read(db):
    return db.execute("SELECT due_on FROM assignment WHERE id = ?", (ROW,)).fetchone()[0]


def new_read(db):
    return db.execute("SELECT due_date FROM assignment WHERE id = ?", (ROW,)).fetchone()[0]


def old_write(db, value):
    with db:
        changed = db.execute("UPDATE assignment SET due_on = ? WHERE id = ?", (value, ROW))
        check(changed.rowcount == 1, "old write")


def new_only_write(db, value):
    with db:
        changed = db.execute("UPDATE assignment SET due_date = ? WHERE id = ?", (value, ROW))
        check(changed.rowcount == 1, "new-only write")


def add_and_copy(db):
    with db:
        db.execute("ALTER TABLE assignment ADD COLUMN due_date TEXT")
        db.execute("UPDATE assignment SET due_date = due_on")


def pair(db):
    return old_read(db), new_read(db)


# Scenario A: direct rename removes the column expected by old code.
with closing(sqlite3.connect(":memory:")) as db:
    seed(db)
    check(old_read(db) == OLD, "A baseline")
    with db:
        db.execute("ALTER TABLE assignment RENAME COLUMN due_on TO due_date")
    new_only_write(db, NEW)
    check(new_read(db) == NEW, "A new read")
    try:
        old_read(db)  # Simulates choosing the old reader after code rollback.
    except sqlite3.OperationalError as error:
        check("no such column" in str(error).lower() and "due_on" in str(error),
              "A unexpected SQL error")
        print("A / old reader: FAIL (due_on missing)")
    else:
        raise AssertionError("A old reader unexpectedly succeeded")
    columns = [row[1] for row in db.execute("PRAGMA table_info(assignment)")]
    check(columns == ["id", "due_date"] and new_read(db) == NEW, "A retained state")
    print(f"A / schema={','.join(columns)}; new value={new_read(db)}")

# Scenario B: adding/backfilling alone can be compatible for old data,
# but a later write to only the new column silently leaves the old value.
with closing(sqlite3.connect(":memory:")) as db:
    seed(db)
    add_and_copy(db)
    check(pair(db) == (OLD, OLD), "B baseline")
    print("B / backfill: old=2027-06-10; new=2027-06-10")
    new_only_write(db, NEW)
    old, new = pair(db)
    check((old, new) == (OLD, NEW), "B stale old read")
    print(f"B / after new-only write: old={old}; new={new}; FAIL compatibility")

# Scenario C: a fresh fixture, not a repair of B.
# In this narrow update-only transition both writers use due_on.
# The database trigger synchronizes the new column in the same transaction.
with closing(sqlite3.connect(":memory:")) as db:
    seed(db)
    add_and_copy(db)
    with db:
        db.execute("""CREATE TRIGGER sync_due_after_update
            AFTER UPDATE OF due_on ON assignment
            FOR EACH ROW BEGIN
                UPDATE assignment SET due_date = NEW.due_on WHERE id = NEW.id;
            END""")
    check(pair(db) == (OLD, OLD), "C initial")
    old_write(db, NEW)
    check(pair(db) == (NEW, NEW), "C old write")
    print("C / old writer: both=2027-06-12")
    # The candidate reader uses due_date, but its transition writer
    # deliberately calls the same old-column update function.
    old_write(db, "2027-06-14")
    check(pair(db) == ("2027-06-14", "2027-06-14"), "C transition write")
    print("C / candidate transition writer: both=2027-06-14")
    old_write(db, None)
    check(pair(db) == (None, None), "C explicit clear")
    print("C / explicit clear: both=NULL")

print("TRAINING ONLY: 3 memory fixtures; no deployment or restore")
`;

export const PRODUCTION_ROLLBACK_LAB_OUTPUT = `A / old reader: FAIL (due_on missing)
A / schema=id,due_date; new value=2027-06-12
B / backfill: old=2027-06-10; new=2027-06-10
B / after new-only write: old=2027-06-10; new=2027-06-12; FAIL compatibility
C / old writer: both=2027-06-12
C / candidate transition writer: both=2027-06-14
C / explicit clear: both=NULL
TRAINING ONLY: 3 memory fixtures; no deployment or restore`;

export const PRODUCTION_ROLLBACK_LAB_URL = authoredLabDataUrl(PRODUCTION_ROLLBACK_LAB_SOURCE);
