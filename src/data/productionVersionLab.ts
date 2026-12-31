import { authoredLabDataUrl } from './authoredLabFileSource';

export { PRODUCTION_VERSION_LAB_FILENAME, PRODUCTION_VERSION_LAB_ID, PRODUCTION_VERSION_LAB_RESOURCE } from './productionSupplement';

// One reviewed source for screen, native file download and both course ZIPs.
export const PRODUCTION_VERSION_LAB_SOURCE = `# Synthetic SQLite training, memory only. No files or network.
import sqlite3
from contextlib import closing


def check(condition, message):
    if not condition:
        raise AssertionError(message)


def read_row(db):
    return db.execute(
        "SELECT title, due_date, version FROM assignment WHERE id = ?",
        ("HW-LOCAL-41",),
    ).fetchone()


def save_title(db, title, expected_version):
    with db:
        return db.execute(
            "UPDATE assignment SET title = ?, version = version + 1 "
            "WHERE id = ? AND version = ?",
            (title, "HW-LOCAL-41", expected_version),
        ).rowcount


def save_date(db, due_date, expected_version):
    with db:
        return db.execute(
            "UPDATE assignment SET due_date = ?, version = version + 1 "
            "WHERE id = ? AND version = ?",
            (due_date, "HW-LOCAL-41", expected_version),
        ).rowcount


with closing(sqlite3.connect(":memory:")) as db:
    with db:
        db.execute("CREATE TABLE assignment (id TEXT PRIMARY KEY, "
                   "title TEXT NOT NULL, due_date TEXT NOT NULL, "
                   "version INTEGER NOT NULL)")
        db.execute("INSERT INTO assignment VALUES (?, ?, ?, ?)",
                   ("HW-LOCAL-41", "Read chapter", "Monday", 1))

    start = read_row(db)
    check(start == ("Read chapter", "Monday", 1), "fixture")
    print("start:", start)

    # Both forms originally read version 1. A writes first.
    rows = save_title(db, "Read chapter 2", 1)
    after_a = read_row(db)
    check(rows == 1 and after_a == ("Read chapter 2", "Monday", 2), "A")
    print(f"A: rows={rows}; {after_a}")

    # B intends only a date edit but still carries version 1.
    rows = save_date(db, "Wednesday", 1)
    after_stale = read_row(db)
    check(rows == 0 and after_stale == after_a, "stale write")
    print(f"B stale: rows={rows}; {after_stale}")

    # Separate, explicitly approved review of version 2 in this exercise.
    # Do not silently replace expected_version and retry on a real service.
    reviewed_version = 2
    rows = save_date(db, "Wednesday", reviewed_version)
    final = read_row(db)
    check(rows == 1 and final == ("Read chapter 2", "Wednesday", 3), "review")
    print(f"B reviewed: rows={rows}; {final}")
    print("local version check: passed; API and concurrent load: not run")


# Two independent databases for an ID-reuse contract.
# G1/G2 stand for distinct creation identities, not reusable user input.
def reused_identity_trial(use_generation):
    with closing(sqlite3.connect(":memory:")) as db:
        with db:
            db.execute("CREATE TABLE assignment (id TEXT PRIMARY KEY, "
                       "generation TEXT NOT NULL, title TEXT NOT NULL, "
                       "due_date TEXT NOT NULL, version INTEGER NOT NULL)")
            db.execute("INSERT INTO assignment VALUES (?, ?, ?, ?, ?)",
                       ("HW-LOCAL-42", "G1", "Old chapter", "Monday", 1))
        def read():
            return db.execute(
                "SELECT generation, title, due_date, version FROM assignment WHERE id=?",
                ("HW-LOCAL-42",),
            ).fetchone()

        original = read()
        check(original == ("G1", "Old chapter", "Monday", 1), "original generation")
        # Simulate an allowed ID reuse in this isolated fixture only.
        with db:
            db.execute("DELETE FROM assignment WHERE id=?", ("HW-LOCAL-42",))
            db.execute("INSERT INTO assignment VALUES (?, ?, ?, ?, ?)",
                       ("HW-LOCAL-42", "G2", "New chapter", "Friday", 1))
        recreated = read()
        check(recreated == ("G2", "New chapter", "Friday", 1), "new generation")
        print("before stale:", original, "now:", recreated)

        sql = ("UPDATE assignment SET due_date=?, version=version+1 "
               "WHERE id=? AND version=?")
        args = ("Wednesday", "HW-LOCAL-42", original[3])
        if use_generation:
            sql += " AND generation=?"
            args += (original[0],)
        with db:
            rows = db.execute(sql, args).rowcount
        after = read()

        if not use_generation:
            check(rows == 1 and after == ("G2", "New chapter", "Wednesday", 2),
                  "weak guard wrongly edits new generation")
            print(f"ID + version: rows={rows}; {after}")
            return

        check(rows == 0 and after == recreated, "generation guard")
        print(f"ID + version + generation: rows={rows}; {after}")
        # Separate new edit explicitly based on the new record, not a retry.
        with db:
            rows = db.execute(sql, ("Thursday", "HW-LOCAL-42",
                                   recreated[3], recreated[0])).rowcount
        final = read()
        check(rows == 1 and final == ("G2", "New chapter", "Thursday", 2),
              "new generation control")
        print(f"new record edit: rows={rows}; {final}")


reused_identity_trial(False)
reused_identity_trial(True)


# Independent fixtures: a different writer changes a protected field.
# The token must advance on all relevant writes, not only this one endpoint.
def alternate_writer_trial(advance_version):
    with closing(sqlite3.connect(":memory:")) as db:
        with db:
            db.execute("CREATE TABLE assignment (id TEXT PRIMARY KEY, "
                       "title TEXT NOT NULL, due_date TEXT NOT NULL, "
                       "version INTEGER NOT NULL)")
            db.execute("INSERT INTO assignment VALUES (?, ?, ?, ?)",
                       ("HW-LOCAL-41", "Original", "Monday", 1))
        before = read_row(db)
        check(before == ("Original", "Monday", 1), "alternate writer fixture")
        sql = "UPDATE assignment SET title=?"
        if advance_version:
            sql += ", version=version+1"
        with db:
            changed = db.execute(sql + " WHERE id=?",
                                 ("Alternate edit", "HW-LOCAL-41")).rowcount
        current = read_row(db)
        expected_version = 2 if advance_version else 1
        check(changed == 1 and current == ("Alternate edit", "Monday", expected_version),
              "alternate writer token")
        print(f"alternate writer advances={advance_version}: {current}")

        rows = save_title(db, "Old draft", before[2])
        final = read_row(db)
        if advance_version:
            check(rows == 0 and final == current, "stale draft rejected")
        else:
            check(rows == 1 and final == ("Old draft", "Monday", 2),
                  "stale draft incorrectly accepted")
        print(f"old draft: rows={rows}; {final}")


alternate_writer_trial(False)
alternate_writer_trial(True)
`;

export const PRODUCTION_VERSION_LAB_OUTPUT = [
  "start: ('Read chapter', 'Monday', 1)",
  "A: rows=1; ('Read chapter 2', 'Monday', 2)",
  "B stale: rows=0; ('Read chapter 2', 'Monday', 2)",
  "B reviewed: rows=1; ('Read chapter 2', 'Wednesday', 3)",
  "local version check: passed; API and concurrent load: not run",
  "before stale: ('G1', 'Old chapter', 'Monday', 1) now: ('G2', 'New chapter', 'Friday', 1)",
  "ID + version: rows=1; ('G2', 'New chapter', 'Wednesday', 2)",
  "before stale: ('G1', 'Old chapter', 'Monday', 1) now: ('G2', 'New chapter', 'Friday', 1)",
  "ID + version + generation: rows=0; ('G2', 'New chapter', 'Friday', 1)",
  "new record edit: rows=1; ('G2', 'New chapter', 'Thursday', 2)",
  "alternate writer advances=False: ('Alternate edit', 'Monday', 1)",
  "old draft: rows=1; ('Old draft', 'Monday', 2)",
  "alternate writer advances=True: ('Alternate edit', 'Monday', 2)",
  "old draft: rows=0; ('Alternate edit', 'Monday', 2)",
].join('\n');

export const PRODUCTION_VERSION_LAB_URL = authoredLabDataUrl(PRODUCTION_VERSION_LAB_SOURCE);
