import { authoredLabDataUrl } from './authoredLabFileSource';

export { PRODUCTION_ROLLBACK_LAB_FILENAME, PRODUCTION_ROLLBACK_LAB_ID, PRODUCTION_ROLLBACK_LAB_RESOURCE } from './productionSupplement';

// Seven independent, synthetic in-memory databases. Never open a real DB.
export const PRODUCTION_ROLLBACK_LAB_SOURCE = `# SQLite training only. Seven separate in-memory databases.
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


def old_read(db, row_id=ROW):
    return db.execute("SELECT due_on FROM assignment WHERE id = ?", (row_id,)).fetchone()[0]


def new_read(db, row_id=ROW):
    return db.execute("SELECT due_date FROM assignment WHERE id = ?", (row_id,)).fetchone()[0]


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


def pair(db, row_id=ROW):
    return old_read(db, row_id), new_read(db, row_id)


def install_update_sync(db):
    with db:
        db.execute("""CREATE TRIGGER sync_due_after_update
            AFTER UPDATE OF due_on ON assignment
            FOR EACH ROW BEGIN
                UPDATE assignment SET due_date = NEW.due_on WHERE id = NEW.id;
            END""")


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
    install_update_sync(db)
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

# Scenario D: independent fixture with the same UPDATE-only trigger.
# An old writer inserts a new assignment; this is not an UPDATE.
with closing(sqlite3.connect(":memory:")) as db:
    seed(db)
    add_and_copy(db)
    install_update_sync(db)
    old_write(db, NEW)
    check(pair(db) == (NEW, NEW), "D existing update")
    print("D / existing row HW-72: both=2027-06-12")
    inserted = "HW-73"
    with db:
        created = db.execute("INSERT INTO assignment(id,due_on) VALUES (?,?)",
                             (inserted, "2027-06-14"))
        check(created.rowcount == 1, "D insert")
    old, new = pair(db, inserted)
    check((old, new) == ("2027-06-14", None), "D insert divergence")
    check(pair(db) == (NEW, NEW), "D existing row changed")
    ids = [row[0] for row in db.execute("SELECT id FROM assignment ORDER BY id")]
    check(ids == [ROW, inserted], "D row identity")
    print("D / inserted HW-73: old=2027-06-14; new=NULL; FAIL compatibility")
    print("D / both rows exist; earlier HW-72 still matches")

# Scenario E: distinguish an unmigrated value from an explicitly cleared one.
# Both rows have the same old/new pair, but only one new value is authoritative.
with closing(sqlite3.connect(":memory:")) as db:
    seed(db)
    with db:
        db.execute("ALTER TABLE assignment ADD COLUMN due_date TEXT")
        db.execute("ALTER TABLE assignment ADD COLUMN due_date_ready INTEGER NOT NULL DEFAULT 0")
        db.execute("INSERT INTO assignment(id,due_on) VALUES (?,?)", ("HW-73", OLD))
        cleared = db.execute("UPDATE assignment SET due_date=NULL,due_date_ready=1 WHERE id=?", ("HW-73",))
        check(cleared.rowcount == 1, "E clear write")
    raw = list(db.execute("SELECT id,due_on,due_date,due_date_ready FROM assignment ORDER BY id"))
    check(raw == [(ROW, OLD, None, 0), ("HW-73", OLD, None, 1)], "E source states")
    print("E / same old date and new NULL; HW-72 pending, HW-73 explicitly cleared")

    fallback = list(db.execute("SELECT id,COALESCE(due_date,due_on) FROM assignment ORDER BY id"))
    check(fallback == [(ROW, OLD), ("HW-73", OLD)], "E fallback read")
    print("E / COALESCE returns old date for both; cleared HW-73 is wrong")

    chosen = list(db.execute("""SELECT id,
        CASE WHEN due_date_ready=1 THEN due_date ELSE due_on END
        FROM assignment ORDER BY id"""))
    check(chosen == [(ROW, OLD), ("HW-73", None)], "E marker read")
    check(old_read(db, "HW-73") == OLD, "E old reader limitation")
    print("E / marker reader: HW-72=2027-06-10; HW-73=NULL; old reader still stale")

# F: two more independent fixtures with the same ordered attempts.
# A delayed batch captured old values before the explicit clear.
# This is sequential replay, not a concurrent workload or locking test.
for guarded in (False, True):
    with closing(sqlite3.connect(":memory:")) as db:
        seed(db)
        with db:
            db.execute("ALTER TABLE assignment ADD COLUMN due_date TEXT")
            db.execute("ALTER TABLE assignment ADD COLUMN due_date_ready INTEGER NOT NULL DEFAULT 0")
            db.execute("INSERT INTO assignment(id,due_on) VALUES (?,?)", ("HW-73", OLD))
        snapshot = list(db.execute("SELECT id,due_on FROM assignment ORDER BY id"))
        check(snapshot == [(ROW, OLD), ("HW-73", OLD)], "F captured snapshot")
        with db:
            changed = db.execute("UPDATE assignment SET due_date=NULL,due_date_ready=1 WHERE id=?", (ROW,))
            check(changed.rowcount == 1, "F explicit clear")
        before_batch = list(db.execute("SELECT id,due_date,due_date_ready FROM assignment ORDER BY id"))
        check(before_batch == [(ROW, None, 1), ("HW-73", None, 0)], "F pre-batch states")

        sql = "UPDATE assignment SET due_date=?,due_date_ready=1 WHERE id=?"
        if guarded:
            sql += " AND due_date_ready=0"
        counts = []
        with db:
            for row_id, old_value in snapshot:
                counts.append(db.execute(sql, (old_value, row_id)).rowcount)
        actual = list(db.execute("SELECT id,due_date,due_date_ready FROM assignment ORDER BY id"))
        if guarded:
            check(counts == [0, 1], "F guarded counts")
            check(actual == [(ROW, None, 1), ("HW-73", OLD, 1)], "F guarded values")
            check(old_read(db) == OLD, "F old reader limitation")
            print("F / guarded batch: changed=0,1; HW-72=NULL; HW-73=2027-06-10")
            print("F / new values retained; old HW-72 reader still stale")
        else:
            check(counts == [1, 1], "F unguarded counts")
            check(actual == [(ROW, OLD, 1), ("HW-73", OLD, 1)], "F overwritten clear")
            print("F / unguarded batch: changed=1,1; HW-72=2027-06-10; HW-73=2027-06-10")
            print("F / explicit clear overwritten; FAIL migration")

print("TRAINING ONLY: 7 memory fixtures; no deployment or restore")
`;

export const PRODUCTION_ROLLBACK_LAB_OUTPUT = `A / old reader: FAIL (due_on missing)
A / schema=id,due_date; new value=2027-06-12
B / backfill: old=2027-06-10; new=2027-06-10
B / after new-only write: old=2027-06-10; new=2027-06-12; FAIL compatibility
C / old writer: both=2027-06-12
C / candidate transition writer: both=2027-06-14
C / explicit clear: both=NULL
D / existing row HW-72: both=2027-06-12
D / inserted HW-73: old=2027-06-14; new=NULL; FAIL compatibility
D / both rows exist; earlier HW-72 still matches
E / same old date and new NULL; HW-72 pending, HW-73 explicitly cleared
E / COALESCE returns old date for both; cleared HW-73 is wrong
E / marker reader: HW-72=2027-06-10; HW-73=NULL; old reader still stale
F / unguarded batch: changed=1,1; HW-72=2027-06-10; HW-73=2027-06-10
F / explicit clear overwritten; FAIL migration
F / guarded batch: changed=0,1; HW-72=NULL; HW-73=2027-06-10
F / new values retained; old HW-72 reader still stale
TRAINING ONLY: 7 memory fixtures; no deployment or restore`;

export const PRODUCTION_ROLLBACK_LAB_URL = authoredLabDataUrl(PRODUCTION_ROLLBACK_LAB_SOURCE);
