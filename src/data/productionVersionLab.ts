import { authoredLabDataUrl } from './authoredLabFileSource';

export const PRODUCTION_VERSION_LAB_FILENAME = 'version_guard_lab.py';
export const PRODUCTION_VERSION_LAB_ID = 'integration-version-guard-lab';
export const PRODUCTION_VERSION_LAB_RESOURCE = {
  lesson: 14,
  filename: PRODUCTION_VERSION_LAB_FILENAME,
  path: `resources/production-labs/${PRODUCTION_VERSION_LAB_FILENAME}`,
  runtime: 'Python 3.11+ (sqlite3 standard library)',
  scope: 'in-memory-sequential-synthetic-record',
  execution: 'manual-terminal',
} as const;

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
`;

export const PRODUCTION_VERSION_LAB_OUTPUT = [
  "start: ('Read chapter', 'Monday', 1)",
  "A: rows=1; ('Read chapter 2', 'Monday', 2)",
  "B stale: rows=0; ('Read chapter 2', 'Monday', 2)",
  "B reviewed: rows=1; ('Read chapter 2', 'Wednesday', 3)",
  "local version check: passed; API and concurrent load: not run",
].join('\n');

export const PRODUCTION_VERSION_LAB_URL = authoredLabDataUrl(PRODUCTION_VERSION_LAB_SOURCE);
