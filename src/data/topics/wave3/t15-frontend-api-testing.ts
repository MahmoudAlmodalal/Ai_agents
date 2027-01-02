import {renderIntegrationDecisionGuide,integrationDecisionReturn} from '../../integrationDecisionGuide';
import {renderTestEvidenceChoice,testEvidenceChoiceReturn} from '../../testEvidenceChoice';
import { TopicItem } from '@/src/types/topic.ts';
import { calculateReadingTime } from '@/src/utils/searchUtils.ts';

function escapeHtml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

function copyableCode(code: string, label: string, language: string): string {
  return `
    <div class="code-container my-4" dir="ltr">
      <div class="code-header"><span class="code-lang">${escapeHtml(language)}</span></div>
      <pre class="code-content overflow-x-auto"><code>${escapeHtml(code)}</code></pre>
      <button class="copy-btn" type="button" aria-label="${escapeHtml(label)}">${escapeHtml(label)}</button>
    </div>
  `;
}

const contractWorksheet = `{
  "endpoint": "exact method and path from docs/API_CONTRACTS.md",
  "request": "exact fields and types from the contract",
  "success": "documented status and response schema",
  "authentication": "cookie session | bearer token | none, as documented",
  "authorization": "rule from docs/PERMISSIONS_MATRIX.md",
  "errors": "documented statuses and error body; do not invent an envelope"
}`;

const requestPattern = `const apiUrl = new URL(pathFromContract, apiBaseUrl);
const isCrossOrigin = apiUrl.origin !== window.location.origin;
const credentials: RequestCredentials = isCookieSession
  ? (isCrossOrigin ? "include" : "same-origin")
  : "omit";
const body = requestBody === undefined ? undefined : JSON.stringify(requestBody);

const response = await fetch(apiUrl, {
  method: methodFromContract,
  headers: headersFromTheSelectedAuthContract,
  credentials,
  ...(body === undefined ? {} : { body }),
});

// Decode the success or error shape documented for this endpoint.
const outcome = await mapResponseUsingContract(response, endpointContract);`;

const calendarFormLab = `<!doctype html>
<html lang="en">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width">
<title>Calendar date preview</title>
<p>Browser zone: <span id="zone"></span></p>
<p>Wrong day display: <span id="wrong"></span></p>
<p>Saved instant locally: <span id="saved"></span></p>
<label for="day">Due date</label>
<input type="date" id="day" required>
<button type="button" id="preview">Preview JSON</button>
<p>Local preview (not saved):</p>
<output id="result" aria-label="Local preview"></output>
<script>
  // A synthetic, already validated API response.
  const fixture = {
    dueDate: "2027-01-02",
    savedAt: "2027-01-02T00:30:00+02:00"
  };
  const byId = id => document.getElementById(id);
  const formatDay = new Intl.DateTimeFormat("en-GB", {
    year: "numeric", month: "2-digit", day: "2-digit"
  });
  const formatInstant = new Intl.DateTimeFormat("en-GB", {
    year: "numeric", month: "2-digit", day: "2-digit",
    hour: "2-digit", minute: "2-digit", hourCycle: "h23"
  });
  byId("zone").textContent = formatDay.resolvedOptions().timeZone;
  // Deliberately wrong: treating a day as UTC midnight.
  byId("wrong").textContent =
    formatDay.format(new Date(fixture.dueDate));
  // Correct for an instant: format it in the viewer's zone.
  byId("saved").textContent =
    formatInstant.format(new Date(fixture.savedAt));
  // A calendar day stays a string, not a Date instant.
  byId("day").value = fixture.dueDate;
  byId("preview").addEventListener("click", () => {
    const day = byId("day");
    byId("result").textContent = day.checkValidity()
      ? JSON.stringify({ dueDate: day.value })
      : "Date required";
  });
</script>
</html>`;

const fetchStatusLab = `import assert from "node:assert/strict";
import { createServer } from "node:http";
import { once } from "node:events";

const seen = [];
const server = createServer((request, response) => {
  seen.push(request.url);
  if (request.url === "/ok") {
    response.writeHead(200, { "Content-Type": "application/json" });
    response.end(JSON.stringify({ id: "DEMO-01" }));
  } else if (request.url === "/missing") {
    response.writeHead(404, { "Content-Type": "application/json" });
    response.end(JSON.stringify({ error: "Not found" }));
  } else {
    response.writeHead(502, { "Content-Type": "text/html" });
    response.end("<h1>Bad gateway</h1>");
  }
});

server.listen(0, "127.0.0.1");
await once(server, "listening");
const origin = "http://127.0.0.1:" + server.address().port;

try {
  for (const [path, expected] of [
    ["/ok", [200, true, "json"]],
    ["/missing", [404, false, "json"]],
    ["/gateway", [502, false, "parse-error"]],
  ]) {
    const response = await fetch(origin + path, {
      signal: AbortSignal.timeout(5000),
    });
    let bodyKind;
    // Deliberate diagnostic, not production error handling.
    try {
      await response.json();
      bodyKind = "json";
    } catch (error) {
      assert.equal(error.name, "SyntaxError");
      bodyKind = "parse-error";
    }
    const result = [response.status, response.ok, bodyKind];
    assert.deepEqual(result, expected);
    console.log(path + ": " + result.join(" | "));
  }

  const controller = new AbortController();
  controller.abort();
  await assert.rejects(
    fetch(origin + "/ok", { signal: controller.signal }),
    { name: "AbortError" }
  );
  assert.deepEqual(seen, ["/ok", "/missing", "/gateway"]);
  console.log("Pre-aborted: AbortError; no additional request");
} finally {
  await new Promise((resolve, reject) => {
    server.close(error => error ? reject(error) : resolve());
  });
}`;

const abortWriteLab = `import assert from "node:assert/strict";
import { createServer } from "node:http";
import { once } from "node:events";

const steps = new Map(["stopped", "continued"].map(id => [id, {
  received: Promise.withResolvers(),
  release: Promise.withResolvers(),
  finished: Promise.withResolvers(),
}]));
const records = new Map();
const seen = [];
function reply(response, code, body) {
  response.writeHead(code, { "Content-Type": "application/json" });
  response.end(JSON.stringify(body));
}
const server = createServer(async (request, response) => {
  const id = request.url.slice(1);
  const step = steps.get(id);
  if (!step) return reply(response, 404, {});
  seen.push([request.method, id]);
  if (request.method === "GET") {
    const record = records.get(id);
    return reply(response, record ? 200 : 404, record ?? { missing: id });
  }
  if (request.method !== "POST") return reply(response, 405, {});
  let body = "";
  for await (const chunk of request) body += chunk.toString();
  step.received.resolve(body);
  // The test harness controls when the server decides, not a wall clock.
  await step.release.promise;
  if (id === "continued") records.set(id, { id, item: body });
  step.finished.resolve();
  // The client already cancelled its wait. This is not a rollback.
  if (!response.destroyed) response.end();
});

server.listen(0, "127.0.0.1");
await once(server, "listening");
const origin = "http://127.0.0.1:" + server.address().port;
try {
  for (const [id, step] of steps) {
    const controller = new AbortController();
    const write = fetch(origin + "/" + id, {
      method: "POST", body: "CAMERA",
      signal: AbortSignal.any([controller.signal, AbortSignal.timeout(5000)]),
    });
    // Wait until the server actually receives the body.
    const received = await Promise.race([
      step.received.promise,
      write.then(() => { throw new Error("unexpected early response"); }),
    ]);
    assert.equal(received, "CAMERA");
    assert.equal(records.has(id), false);
    controller.abort();
    await assert.rejects(write, { name: "AbortError" });
    console.log(id, "client=AbortError", "server=received");
    // Same client outcome, two explicitly chosen server outcomes.
    step.release.resolve();
    await step.finished.promise;
    const read = await fetch(origin + "/" + id, {
      signal: AbortSignal.timeout(5000),
    });
    const expected = id === "continued" ? 200 : 404;
    assert.equal(read.status, expected);
    assert.deepEqual(await read.json(),
      id === "continued" ? { id, item: "CAMERA" } : { missing: id });
    console.log(id, "read=" + read.status, "records=" + records.size);
  }
  assert.deepEqual(seen, [
    ["POST", "stopped"], ["GET", "stopped"],
    ["POST", "continued"], ["GET", "continued"],
  ]);
  assert.deepEqual([...records.keys()], ["continued"]);
  console.log("POST=2; GET=2; automatic retries=0");
} finally {
  for (const step of steps.values()) step.release.resolve();
  server.closeAllConnections();
  await new Promise(resolve => server.close(resolve));
}`;

const parallelReadLab = `import assert from "node:assert/strict";

function read(name, events) {
  let resolve, reject;
  const pending = new Promise((yes, no) => {
    resolve = yes;
    reject = no;
  });
  events.push(name + ":start");
  const promise = pending.then(
    value => {
      events.push(name + ":ok");
      return value;
    },
    error => {
      events.push(name + ":error");
      throw error;
    }
  );
  return { name, promise, resolve, reject };
}

function panel(result) {
  if (result.status === "rejected") {
    return { state: "ERROR", rows: null };
  }
  // Fulfilled is a promise state, not evidence of valid panel data.
  // The local fixture expects an array of nonblank strings.
  const rows = result.value;
  if (!Array.isArray(rows) ||
      ![...rows].every(row => typeof row === "string" && row.trim())) {
    return { state: "INVALID_DATA", rows: null };
  }
  return { state: rows.length ? "READY" : "EMPTY", rows };
}
function start() {
  const events = [];
  const reads = [read("catalog", events), read("notices", events)];
  const promises = reads.map(item => item.promise);
  const combined = Promise.all(promises).then(
    () => "ALL_FULFILLED",
    () => "GROUP_REJECTED"
  );
  let allDone = false;
  const settled = Promise.allSettled(promises).then(results => {
    allDone = true;
    return Object.fromEntries(reads.map((item, index) =>
      [item.name, panel(results[index])]));
  });
  return { events, reads, combined, settled, done: () => allDone };
}

// A failure does not cancel other already-started work.
const first = start();
first.reads[0].reject(new Error("fixture catalog failure"));
assert.equal(await first.combined, "GROUP_REJECTED");
assert.equal(first.done(), false, "not all settled");
assert.deepEqual(first.events,
  ["catalog:start", "notices:start", "catalog:error"]);
console.log("first rejection: notices still pending");
first.reads[1].resolve([]);
assert.deepEqual(await first.settled, {
  catalog: { state: "ERROR", rows: null },
  notices: { state: "EMPTY", rows: [] },
}, "failed vs empty");
assert.deepEqual(first.events,
  ["catalog:start", "notices:start", "catalog:error", "notices:ok"]);
console.log("later: catalog=ERROR; notices=EMPTY");

// Success followed by failure still preserves the successful read.
const second = start();
second.reads[0].resolve(["Camera"]);
second.reads[1].reject(new Error("fixture notice failure"));
assert.equal(await second.combined, "GROUP_REJECTED");
assert.deepEqual(await second.settled, {
  catalog: { state: "READY", rows: ["Camera"] },
  notices: { state: "ERROR", rows: null },
}, "keep successful panel");
console.log("other failure: catalog=READY(Camera); notices=ERROR");

// Reverse completion order; output retains input order.
const third = start();
third.reads[1].resolve([]);
third.reads[0].resolve(["Camera"]);
assert.equal(await third.combined, "ALL_FULFILLED");
assert.deepEqual(await third.settled, {
  catalog: { state: "READY", rows: ["Camera"] },
  notices: { state: "EMPTY", rows: [] },
}, "input order");
assert.deepEqual(third.events,
  ["catalog:start", "notices:start", "notices:ok", "catalog:ok"]);
console.log("reverse completion: catalog=READY(Camera); notices=EMPTY");

// Both promises fulfill, but one panel receives an invalid fixture value.
const malformed = [
  ["string", "Camera"], ["object", {}], ["null", null],
  ["bad row", ["Camera", null]], ["blank", [" "]], ["sparse", Array(1)],
];
for (const [label, payload] of malformed) {
  const run = start();
  run.reads[0].resolve(payload);
  run.reads[1].resolve(["Notice"]);
  assert.equal(await run.combined, "ALL_FULFILLED");
  assert.deepEqual(await run.settled, {
    catalog: { state: "INVALID_DATA", rows: null },
    notices: { state: "READY", rows: ["Notice"] },
  }, "fulfilled invalid: " + label);
  console.log("fulfilled " + label + ": catalog=INVALID_DATA; notices=READY");
}

// Reverse which panel receives the invalid value.
const invalidNotice = start();
invalidNotice.reads[0].resolve(["Camera"]);
invalidNotice.reads[1].resolve({ rows: [] });
assert.equal(await invalidNotice.combined, "ALL_FULFILLED");
assert.deepEqual(await invalidNotice.settled, {
  catalog: { state: "READY", rows: ["Camera"] },
  notices: { state: "INVALID_DATA", rows: null },
}, "independent invalid notice");
console.log("fulfilled invalid notice: catalog=READY; notices=INVALID_DATA");
// Independent progressive projection from the same two started promises.
function progressiveRead() {
  const events = [];
  const reads = [read("catalog", events), read("notices", events)];
  const states = { catalog: { state: "PENDING", rows: null },
                   notices: { state: "PENDING", rows: null } };
  const updates = reads.map(item => item.promise.then(
    value => { states[item.name] = panel({ status: "fulfilled", value }); },
    reason => { states[item.name] = panel({ status: "rejected", reason }); }
  ));
  let groupDone = false;
  const finished = Promise.all(updates).then(() => { groupDone = true; });
  return { reads, states, updates, finished, done: () => groupDone, events };
}

const earlyReady = progressiveRead();
earlyReady.reads[0].resolve(["Camera"]);
await earlyReady.updates[0];
assert.deepEqual(earlyReady.states, {
  catalog: { state: "READY", rows: ["Camera"] },
  notices: { state: "PENDING", rows: null },
}, "progressive early ready");
assert.equal(earlyReady.done(), false, "progressive group not done");
assert.deepEqual(earlyReady.events, ["catalog:start", "notices:start", "catalog:ok"]);
console.log("progressive: catalog=READY; notices=PENDING; group=pending");
earlyReady.reads[1].reject(new Error("fixture notices failure"));
await earlyReady.finished;
assert.equal(earlyReady.done(), true);
assert.deepEqual(earlyReady.states, {
  catalog: { state: "READY", rows: ["Camera"] },
  notices: { state: "ERROR", rows: null },
}, "progressive ready preserved");
console.log("progressive: catalog=READY; notices=ERROR; group=done");

const earlyFailure = progressiveRead();
earlyFailure.reads[1].reject(new Error("fixture notices failure"));
await earlyFailure.updates[1];
assert.deepEqual(earlyFailure.states, {
  catalog: { state: "PENDING", rows: null },
  notices: { state: "ERROR", rows: null },
}, "progressive early error");
assert.equal(earlyFailure.done(), false);
console.log("progressive: catalog=PENDING; notices=ERROR; group=pending");
earlyFailure.reads[0].resolve([]);
await earlyFailure.finished;
assert.deepEqual(earlyFailure.states, {
  catalog: { state: "EMPTY", rows: [] },
  notices: { state: "ERROR", rows: null },
}, "progressive empty independent");
console.log("progressive: catalog=EMPTY; notices=ERROR; group=done");

const earlyInvalid = progressiveRead();
earlyInvalid.reads[0].resolve({ rows: [] });
await earlyInvalid.updates[0];
assert.deepEqual(earlyInvalid.states, {
  catalog: { state: "INVALID_DATA", rows: null },
  notices: { state: "PENDING", rows: null },
}, "progressive early invalid");
assert.equal(earlyInvalid.done(), false);
console.log("progressive: catalog=INVALID_DATA; notices=PENDING; group=pending");
earlyInvalid.reads[1].resolve(["Notice"]);
await earlyInvalid.finished;
assert.deepEqual(earlyInvalid.states, {
  catalog: { state: "INVALID_DATA", rows: null },
  notices: { state: "READY", rows: ["Notice"] },
}, "progressive invalid preserved");
console.log("progressive: catalog=INVALID_DATA; notices=READY; group=done");
console.log("Local promises only; HTTP, UI, writes and cancellation NOT RUN");`;

const sessionSwitchLab = `import assert from "node:assert/strict";

function deferred() {
  let resolve, reject;
  const promise = new Promise((yes, no) => {
    resolve = yes;
    reject = no;
  });
  return { promise, resolve, reject };
}

function createView() {
  let account = null, generation = 0, latest = 0;
  let view = ["signed-out"];
  function changeSession(nextAccount) {
    account = nextAccount;
    generation++;
    latest = 0;
    view = account === null ? ["signed-out"] : ["pending"];
  }
  function read(source) {
    assert.notEqual(account, null);
    const session = generation, owner = account;
    const request = ++latest;
    view = ["pending"];
    const isCurrent = () => session === generation &&
      owner === account && request === latest;
    return source.then(
      note => {
        if (isCurrent()) view = ["ready", note];
      },
      () => {
        if (isCurrent()) view = ["error"];
      },
    );
  }
  return { changeSession, read, snapshot: () => [...view] };
}

function check(app, label, expected) {
  const actual = app.snapshot();
  assert.deepEqual(actual, expected, label);
  console.log(label + ": " + actual.join(" "));
}

async function switchAccounts(release, failure = false) {
  const app = createView();
  app.changeSession("A");
  await app.read(Promise.resolve("N-A"));
  check(app, "A visible", ["ready", "N-A"]);
  const old = deferred();
  const oldRead = app.read(old.promise);
  app.changeSession(null);
  check(app, "signed out", ["signed-out"]);
  app.changeSession("B");
  const current = deferred();
  const currentRead = app.read(current.promise);
  check(app, "B waiting", ["pending"]);

  async function releaseOld() {
    if (failure) old.reject(new Error("synthetic failure"));
    else old.resolve("N-A");
    await oldRead;
  }
  if (release === "before") {
    await releaseOld();
    check(app, "old A before B", ["pending"]);
  }
  current.resolve("N-B");
  await currentRead;
  check(app, "B visible", ["ready", "N-B"]);
  if (release === "after") {
    await releaseOld();
    check(app, failure ? "old A error" : "old A after B",
          ["ready", "N-B"]);
  }
}

await switchAccounts("after");
await switchAccounts("before");
await switchAccounts("after", true);

// The same account and request number can recur in a NEW session.
const again = createView();
again.changeSession("A");
const prior = deferred();
const priorRead = again.read(prior.promise);
again.changeSession(null);
again.changeSession("A");
const fresh = deferred();
const freshRead = again.read(fresh.promise);
prior.resolve("N-A-old");
await priorRead;
check(again, "A new session waiting", ["pending"]);
fresh.resolve("N-A-new");
await freshRead;
check(again, "A new session", ["ready", "N-A-new"]);

// With no session change, a later request still supersedes an older one.
const same = createView();
same.changeSession("B");
const first = deferred(), second = deferred();
const firstRead = same.read(first.promise);
const secondRead = same.read(second.promise);
second.resolve("N-B-new");
await secondRead;
first.resolve("N-B-old");
await firstRead;
check(same, "same session latest", ["ready", "N-B-new"]);

// Signing out must clear even a completed view, without another read.
same.changeSession(null);
check(same, "sign out from ready", ["signed-out"]);
same.changeSession("B");
const afterExit = deferred();
const exitRead = same.read(afterExit.promise);
same.changeSession(null);
afterExit.resolve("N-B-late");
await exitRead;
check(same, "late after sign out", ["signed-out"]);

// A CURRENT error is not ignored.
same.changeSession("B");
await same.read(Promise.reject(new Error("synthetic current error")));
check(same, "current error", ["error"]);
// Independent scope fixture: a session has two independent read panels.
function createScopedView() {
  let account = null, generation = 0, serial = 0;
  let latestByPanel = { notes: 0, notices: 0 };
  let views = { notes: ["signed-out"], notices: ["signed-out"] };
  function changeSession(nextAccount) {
    account = nextAccount;
    generation++;
    serial = 0;
    latestByPanel = { notes: 0, notices: 0 };
    const phase = account === null ? "signed-out" : "pending";
    views = { notes: [phase], notices: [phase] };
  }
  function read(panel, source) {
    assert.notEqual(account, null);
    assert.ok(Object.hasOwn(views, panel));
    const session = generation, owner = account, request = ++serial;
    latestByPanel[panel] = request;
    views[panel] = ["pending"];
    const ownsPanel = () => session === generation &&
      owner === account && request === latestByPanel[panel];
    return source.then(
      value => { if (ownsPanel()) views[panel] = ["ready", value]; },
      () => { if (ownsPanel()) views[panel] = ["error"]; }
    );
  }
  return { changeSession, read, snapshot: () => structuredClone(views) };
}
function checkPanels(app, label, notes, notices) {
  const actual = app.snapshot();
  assert.deepEqual(actual, { notes, notices }, label);
  console.log(label + ": " + notes.join(" ") + " | " + notices.join(" "));
}
const scoped = createScopedView();
scoped.changeSession("A");
const note = deferred(), notice = deferred();
const noteRead = scoped.read("notes", note.promise);
const noticeRead = scoped.read("notices", notice.promise);
note.resolve("N-A");
await noteRead;
checkPanels(scoped, "independent notes", ["ready", "N-A"], ["pending"]);
notice.resolve("W-A");
await noticeRead;
checkPanels(scoped, "both A panels", ["ready", "N-A"], ["ready", "W-A"]);
const oldNote = deferred(), currentNote = deferred();
const oldNoteRead = scoped.read("notes", oldNote.promise);
const currentNoteRead = scoped.read("notes", currentNote.promise);
oldNote.resolve("N-A-old");
await oldNoteRead;
checkPanels(scoped, "older notes ignored", ["pending"], ["ready", "W-A"]);
currentNote.resolve("N-A-new");
await currentNoteRead;
checkPanels(scoped, "new notes independent", ["ready", "N-A-new"], ["ready", "W-A"]);
const oldNotice = deferred();
const oldNoticeRead = scoped.read("notices", oldNotice.promise);
scoped.changeSession(null);
checkPanels(scoped, "both cleared", ["signed-out"], ["signed-out"]);
scoped.changeSession("B");
await scoped.read("notes", Promise.resolve("N-B"));
oldNotice.reject(new Error("old A notice"));
await oldNoticeRead;
checkPanels(scoped, "old notice after B", ["ready", "N-B"], ["pending"]);
await scoped.read("notices", Promise.resolve("W-B"));
checkPanels(scoped, "both B panels", ["ready", "N-B"], ["ready", "W-B"]);

const repeat = createScopedView();
repeat.changeSession("A");
const previous = deferred();
const previousRead = repeat.read("notes", previous.promise);
repeat.changeSession(null);
repeat.changeSession("A");
const next = deferred();
const nextRead = repeat.read("notes", next.promise);
previous.resolve("N-A-old");
await previousRead;
checkPanels(repeat, "same owner new session", ["pending"], ["pending"]);
next.resolve("N-A-new");
await nextRead;
checkPanels(repeat, "new session notes", ["ready", "N-A-new"], ["pending"]);
console.log("In-memory view model only; real authentication, HTTP and browser NOT RUN");`;

const replayKeyLab = `import assert from "node:assert/strict";
import { createServer } from "node:http";
import { once } from "node:events";

// One fictional actor, one route, memory only. Not a production API.
const records = new Map();
const seen = [];
let creations = 0;
function reply(response, status, body) {
  response.writeHead(status, { "Content-Type": "application/json" });
  response.end(JSON.stringify(body));
}
const server = createServer(async (request, response) => {
  const key = request.headers["idempotency-key"];
  seen.push([request.method, key]);
  if (request.url !== "/demo" || !["A", "B"].includes(key)) {
    return reply(response, 400, { error: "fixture only" });
  }
  const existing = records.get(key);
  if (request.method === "GET") {
    return reply(response, existing ? 200 : 404,
      existing ?? { error: "not found" });
  }
  if (request.method !== "POST") {
    return reply(response, 405, { error: "method" });
  }
  let item = "";
  for await (const chunk of request) item += chunk.toString();
  if (!["CAMERA", "MIC"].includes(item)) {
    return reply(response, 422, { error: "fixture item" });
  }
  if (existing) {
    if (existing.item !== item) {
      return reply(response, 409, { error: "key payload mismatch" });
    }
    return reply(response, 201, existing);
  }

  const record = { id: ++creations, item };
  records.set(key, record);
  // Deliberate fault: the first A is stored before the socket closes.
  if (key === "A") return response.destroy();
  reply(response, 201, record);
});

server.listen(0, "127.0.0.1");
await once(server, "listening");
const url = "http://127.0.0.1:" + server.address().port + "/demo";
function send(method, key, item) {
  return fetch(url, {
    method, headers: { "Idempotency-Key": key,
      "Content-Type": "text/plain" },
    ...(item === undefined ? {} : { body: item }),
    signal: AbortSignal.timeout(5000),
  });
}
async function check(method, key, item, status, body) {
  const response = await send(method, key, item);
  assert.equal(response.status, status);
  assert.deepEqual(await response.json(), body);
}
const first = { id: 1, item: "CAMERA" };
try {
  await assert.rejects(send("POST", "A", "CAMERA"), { name: "TypeError" });
  assert.equal(creations, 1);
  assert.deepEqual(records.get("A"), first);
  console.log("lost response: one record already stored");

  await check("GET", "A", undefined, 200, first);
  assert.equal(creations, 1);
  console.log("read: 200 | id 1 | one record");

  // Deliberate replay test, not an automatic retry strategy.
  await check("POST", "A", "CAMERA", 201, first);
  assert.equal(creations, 1);
  console.log("same key + same body: 201 | id 1 | one record");

  await check("POST", "A", "MIC", 409, { error: "key payload mismatch" });
  assert.deepEqual(records.get("A"), first);
  assert.equal(creations, 1);
  console.log("same key + changed body: 409 | original remains");

  await check("POST", "B", "CAMERA", 201, { id: 2, item: "CAMERA" });
  assert.equal(creations, 2);
  assert.equal(records.size, 2);
  assert.deepEqual(seen, [["POST", "A"], ["GET", "A"],
    ["POST", "A"], ["POST", "A"], ["POST", "B"]]);
  console.log("new key + same body: 201 | id 2 | two records");
} finally {
  await new Promise((resolve, reject) => {
    server.close(error => error ? reject(error) : resolve());
  });
}`;

const conditionalWriteLab = `import assert from "node:assert/strict";
import { createServer } from "node:http";

let record = { id: "T-1", title: "Old title", due: "Monday" };
let revision = 1;
let reads = 0, patches = 0, writes = 0;
const tag = () => '"r' + revision + '"';
const send = (res, status, body, includeTag = false) => {
  res.writeHead(status, {
    "Content-Type": "application/json",
    "Cache-Control": "no-store",
    ...(includeTag ? { ETag: tag() } : {}),
  });
  res.end(JSON.stringify(body));
};
const server = createServer(async (req, res) => {
  if (req.url !== "/training-record") return send(res, 404, {});
  if (req.method === "GET") {
    reads++;
    return send(res, 200, record, true);
  }
  if (req.method !== "PATCH") return send(res, 405, {});
  patches++;
  // Controlled local fixture; only the known strong tag is supported.
  let raw = "";
  for await (const chunk of req) raw += chunk.toString();
  let body;
  try { body = JSON.parse(raw); }
  catch { return send(res, 400, { error: "bad_json" }); }
  const fields = body && typeof body === "object" ? Object.keys(body) : [];
  if (fields.length !== 1 || !["title", "due"].includes(fields[0]) ||
      typeof body[fields[0]] !== "string" || !body[fields[0]].trim()) {
    return send(res, 422, { error: "invalid_field" });
  }
  const expected = req.headers["if-match"];
  if (!expected) return send(res, 428, { error: "precondition_required" });
  if (expected !== tag()) return send(res, 412, { error: "stale_revision" });
  // No await between version check and change in this single process.
  record = { ...record, ...body };
  revision++;
  writes++;
  return send(res, 200, record, true);
});

try {
  await new Promise((resolve, reject) => {
    server.once("error", reject);
    server.listen(0, "127.0.0.1", resolve);
  });
  const url = "http://127.0.0.1:" + server.address().port + "/training-record";
  async function request(method, body, etag) {
    const response = await fetch(url, {
      method, signal: AbortSignal.timeout(5000),
      headers: {
        ...(body ? { "Content-Type": "application/json" } : {}),
        ...(etag ? { "If-Match": etag } : {}),
      },
      ...(body ? { body: JSON.stringify(body) } : {}),
    });
    return { status: response.status, tag: response.headers.get("etag"),
             body: await response.json() };
  }
  const read = () => request("GET");
  const patch = (body, etag) => request("PATCH", body, etag);
  const original = { id: "T-1", title: "Old title", due: "Monday" };
  const a = await read(), b = await read();
  assert.deepEqual(a, { status: 200, tag: '"r1"', body: original });
  assert.deepEqual(b, a);
  const draftB = { due: "Tuesday" };
  const changed = { ...original, title: "Reviewed title" };

  assert.deepEqual(await patch({ title: "Reviewed title" }, a.tag),
                   { status: 200, tag: '"r2"', body: changed });
  assert.deepEqual(await patch(draftB, b.tag),
                   { status: 412, tag: null, body: { error: "stale_revision" } });
  const afterConflict = await read();
  assert.deepEqual(afterConflict, { status: 200, tag: '"r2"', body: changed });
  assert.deepEqual(draftB, { due: "Tuesday" });
  assert.equal(writes, 1);
  console.log("A: 200 r2; B: 412; read: title kept, due Monday");

  assert.deepEqual(await patch(draftB),
                   { status: 428, tag: null, body: { error: "precondition_required" } });
  const reviewed = await read();
  assert.deepEqual(reviewed, afterConflict);
  assert.equal(writes, 1);
  console.log("Missing If-Match: 428; read still r2");

  // A third client reads r2 and saves a different title before B confirms.
  const c = await read();
  assert.deepEqual(c, reviewed);
  const newer = { ...changed, title: "Newer reviewed title" };
  assert.deepEqual(await patch({ title: newer.title }, c.tag),
                   { status: 200, tag: '"r3"', body: newer });
  // B's explicit confirmation was for r2, not for the newer r3.
  assert.deepEqual(await patch(draftB, reviewed.tag),
                   { status: 412, tag: null, body: { error: "stale_revision" } });
  const reReviewed = await read();
  assert.deepEqual(reReviewed, { status: 200, tag: '"r3"', body: newer });
  assert.deepEqual(draftB, { due: "Tuesday" });
  assert.equal(writes, 2);
  console.log("C: 200 r3; B reviewed r2: 412; newer title kept, due Monday");

  // A separate new review and explicit confirmation, not an automatic retry.
  const confirmed = { ...newer, due: "Tuesday" };
  assert.deepEqual(await patch(draftB, reReviewed.tag),
                   { status: 200, tag: '"r4"', body: confirmed });
  assert.deepEqual(await read(), { status: 200, tag: '"r4"', body: confirmed });
  assert.deepEqual([reads, patches, writes], [7, 6, 3]);
  console.log("New explicit reapply: 200 r4; newer title and due Tuesday kept");
  console.log("GET=7; PATCH=6; applied writes=3; no automatic retry");
} finally {
  server.closeAllConnections();
  await new Promise(resolve => server.close(resolve));
}`;

const readRevalidationLab = `import assert from "node:assert/strict";
import { createServer } from "node:http";

let items = [{ id: "EQ-1", name: "Camera" }];
let revision = 1;
const tag = () => '"v' + revision + '"';
const accessories = [{ id: "AC-1", name: "Cable" }];
// Two independent, fixed public targets on the same path.
const filtered = new Map([
  ["/public-catalog?kind=camera", [{ id: "EQ-1", name: "Camera" }]],
  ["/public-catalog?kind=cable", accessories],
]);
const requests = [];
const localizedPath = "/public-localized";
const localized = new Map([
  ["en", { tag: '"locale-en"', items: [{ id: "EQ-1", name: "Camera" }] }],
  ["ar", { tag: '"locale-ar"', items: [{ id: "EQ-1", name: "كاميرا" }] }],
]);
const localizedRequests = [];
const server = createServer((req, res) => {
  if (req.method === "GET" && req.url === localizedPath) {
    // The fixture supports only these exact two language values.
    const language = req.headers["accept-language"];
    const selected = localized.get(language);
    if (!selected) return res.writeHead(406).end();
    const sent = req.headers["if-none-match"] ?? null;
    localizedRequests.push([req.url, language, sent]);
    const headers = { ETag: selected.tag, "Cache-Control": "no-cache",
                      Vary: "Accept-Language" };
    if (sent === selected.tag) return res.writeHead(304, headers).end();
    res.writeHead(200, { ...headers, "Content-Type": "application/json",
                         "Content-Language": language });
    return res.end(JSON.stringify(selected.items));
  }
  if (req.method !== "GET" ||
      (!["/public-catalog", "/public-accessories"].includes(req.url) && !filtered.has(req.url))) {
    res.writeHead(404).end();
    return;
  }
  const sent = req.headers["if-none-match"] ?? null;
  requests.push([req.url, sent]);
  const accessory = req.url === "/public-accessories";
  const currentTag = accessory || filtered.has(req.url) ? '"v1"' : tag();
  const headers = { ETag: currentTag, "Cache-Control": "no-cache" };
  // Only one exact, strong training tag; not a general HTTP parser.
  if (sent === currentTag) {
    res.writeHead(304, headers).end();
    return;
  }
  res.writeHead(200, { ...headers, "Content-Type": "application/json" });
  res.end(JSON.stringify(filtered.get(req.url) ?? (accessory ? accessories : items)));
});

try {
  await new Promise((resolve, reject) => {
    server.once("error", reject);
    server.listen(0, "127.0.0.1", resolve);
  });
  const base = "http://127.0.0.1:" + server.address().port;
  async function read(validator, path = "/public-catalog") {
    const response = await fetch(base + path, {
      redirect: "error",
      headers: validator ? { "If-None-Match": validator } : {},
      signal: AbortSignal.timeout(5000),
    });
    const url = new URL(response.url);
    // The exact request target includes the query, not just the pathname.
    return { path: url.pathname + url.search,
             status: response.status, ok: response.ok,
             tag: response.headers.get("etag"), raw: await response.text() };
  }

  function representation(reply, stored) {
    if (reply.status === 304) {
      assert.equal(reply.raw, "");
      // Tag alone is not data. Only the matching retained bytes can be reused.
      return stored?.path === reply.path && stored.tag === reply.tag ? stored : null;
    }
    assert.equal(reply.status, 200);
    return { path: reply.path, tag: reply.tag, items: JSON.parse(reply.raw) };
  }

  const first = await read();
  const original = representation(first, null);
  assert.deepEqual(original, { path: "/public-catalog", tag: '"v1"', items: [{ id: "EQ-1", name: "Camera" }] });
  console.log("GET: 200 v1 Camera");

  const unchanged = await read(original.tag);
  assert.deepEqual(unchanged, { path: "/public-catalog", status: 304, ok: false, tag: '"v1"', raw: "" });
  assert.deepEqual(representation(unchanged, original), original);
  console.log("Conditional GET: 304 empty body, Camera retained");

  const noBytes = await read(original.tag);
  assert.equal(noBytes.status, 304);
  assert.equal(representation(noBytes, null), null);
  console.log("304 without stored bytes: unknown, not empty");
  const recovered = representation(await read(), null);
  assert.deepEqual(recovered, original);
  console.log("Explicit unconditional GET: 200 v1 Camera");

  // Deliberately send the catalog tag for a different public resource.
  const wrongScope = await read(original.tag, "/public-accessories");
  assert.deepEqual(wrongScope, {
    path: "/public-accessories", status: 304, ok: false, tag: '"v1"', raw: ""
  });
  assert.equal(representation(wrongScope, original), null);
  console.log("304 same tag, different path: unknown, not Camera");

  const accessory = representation(await read(undefined, "/public-accessories"), null);
  assert.deepEqual(accessory, {
    path: "/public-accessories", tag: '"v1"', items: [{ id: "AC-1", name: "Cable" }]
  });
  assert.equal(accessory.tag, original.tag);
  assert.notDeepEqual(accessory.items, original.items);
  console.log("Explicit accessories GET: 200 v1 Cable");
  const accessoryUnchanged = await read(accessory.tag, "/public-accessories");
  assert.equal(accessoryUnchanged.status, 304);
  assert.deepEqual(representation(accessoryUnchanged, accessory), accessory);
  console.log("304 matching accessories path and tag: Cable retained");

  // Fixture changes its public representation, not an HTTP write.
  items = [{ id: "EQ-2", name: "Mic" }];
  revision++;
  const changed = representation(await read(recovered.tag), recovered);
  assert.deepEqual(changed, { path: "/public-catalog", tag: '"v2"', items: [{ id: "EQ-2", name: "Mic" }] });
  assert.equal(original.items[0].name, "Camera");
  console.log("Old validator: 200 v2 Mic");

  items = [];
  revision++;
  const empty = representation(await read(changed.tag), changed);
  assert.deepEqual(empty, { path: "/public-catalog", tag: '"v3"', items: [] });
  assert.deepEqual(requests, [
    ["/public-catalog", null], ["/public-catalog", '"v1"'],
    ["/public-catalog", '"v1"'], ["/public-catalog", null],
    ["/public-accessories", '"v1"'], ["/public-accessories", null],
    ["/public-accessories", '"v1"'],
    ["/public-catalog", '"v1"'], ["/public-catalog", '"v2"']
  ]);
  console.log("200 []: actual empty catalog");

  const cameraTarget = "/public-catalog?kind=camera";
  const cableTarget = "/public-catalog?kind=cable";
  const scopedCamera = representation(await read(undefined, cameraTarget), null);
  assert.deepEqual(scopedCamera, {
    path: cameraTarget, tag: '"v1"', items: [{ id: "EQ-1", name: "Camera" }]
  });
  console.log("Filtered Camera: 200 v1");
  const wrongQuery = await read(scopedCamera.tag, cableTarget);
  assert.deepEqual(wrongQuery, {
    path: cableTarget, status: 304, ok: false, tag: '"v1"', raw: ""
  });
  assert.equal(representation(wrongQuery, scopedCamera), null);
  console.log("304 same pathname and tag, different query: unknown, not Camera");
  const scopedCable = representation(await read(undefined, cableTarget), null);
  assert.deepEqual(scopedCable, {
    path: cableTarget, tag: '"v1"', items: [{ id: "AC-1", name: "Cable" }]
  });
  console.log("Explicit filtered Cable GET: 200 v1");
  const exactQuery = await read(scopedCable.tag, cableTarget);
  assert.equal(exactQuery.status, 304);
  assert.deepEqual(representation(exactQuery, scopedCable), scopedCable);
  assert.deepEqual(requests.slice(9), [
    [cameraTarget, null], [cableTarget, '"v1"'],
    [cableTarget, null], [cableTarget, '"v1"']
  ]);
  assert.equal(requests.length, 13);
  console.log("304 exact query and tag: Cable retained; GET=13, no HTTP writes");

  // Same target, different representation-selecting request header.
  async function readLocalized(language, validator) {
    const response = await fetch(base + localizedPath, {
      redirect: "error",
      headers: { "Accept-Language": language,
                 ...(validator ? { "If-None-Match": validator } : {}) },
      signal: AbortSignal.timeout(5000),
    });
    const url = new URL(response.url);
    const reply = { path: url.pathname + url.search, language,
                    status: response.status, tag: response.headers.get("etag"),
                    vary: response.headers.get("vary"), raw: await response.text(),
                    contentLanguage: response.headers.get("content-language") };
    assert.equal(reply.path, localizedPath);
    assert.equal(reply.vary?.toLowerCase(), "accept-language");
    return reply;
  }

  // A fixed manual cache key for the one declared Vary field in this fixture.
  const variantKey = (path, language) => JSON.stringify([path, language]);
  const variants = new Map();
  const pathOnly = new Map(); // deliberately insufficient for two variants
  function localizedRepresentation(reply, stored) {
    if (reply.status === 304) {
      assert.equal(reply.raw, "");
      return stored?.path === reply.path && stored.language === reply.language
        && stored.tag === reply.tag ? stored : null;
    }
    assert.equal(reply.status, 200);
    assert.equal(reply.contentLanguage, reply.language);
    return { path: reply.path, language: reply.language,
             tag: reply.tag, items: JSON.parse(reply.raw) };
  }

  const english = localizedRepresentation(await readLocalized("en"), null);
  assert.deepEqual(english, { path: localizedPath, language: "en",
    tag: '"locale-en"', items: [{ id: "EQ-1", name: "Camera" }] });
  variants.set(variantKey(localizedPath, "en"), english);
  pathOnly.set(localizedPath, english);

  const arabic = localizedRepresentation(await readLocalized("ar", english.tag), null);
  assert.deepEqual(arabic, { path: localizedPath, language: "ar",
    tag: '"locale-ar"', items: [{ id: "EQ-1", name: "كاميرا" }] });
  assert.notEqual(english.tag, arabic.tag);
  variants.set(variantKey(localizedPath, "ar"), arabic);
  pathOnly.set(localizedPath, arabic);
  assert.equal(variants.size, 2);
  assert.equal(pathOnly.size, 1);
  console.log("Same URL, English tag sent for Arabic: 200 locale-ar; distinct variants");

  // A path-only slot has displaced the English entry. Its validator is wrong
  // for English, so the server sends English bytes again, not 304.
  const pathOnlyEntry = pathOnly.get(localizedPath);
  assert.deepEqual(pathOnlyEntry, arabic);
  const repeat = await readLocalized("en", pathOnlyEntry.tag);
  assert.equal(repeat.status, 200);
  assert.deepEqual(localizedRepresentation(repeat, pathOnlyEntry), english);
  console.log("Path-only cache lost English: 200 locale-en, not 304");

  const storedEnglish = variants.get(variantKey(localizedPath, "en"));
  const storedArabic = variants.get(variantKey(localizedPath, "ar"));
  const en304 = await readLocalized("en", storedEnglish.tag);
  const ar304 = await readLocalized("ar", storedArabic.tag);
  assert.equal(en304.status, 304);
  assert.equal(ar304.status, 304);
  assert.deepEqual(localizedRepresentation(en304, storedEnglish), english);
  assert.deepEqual(localizedRepresentation(ar304, storedArabic), arabic);
  assert.equal(localizedRepresentation(en304, storedArabic), null);
  assert.equal(localizedRepresentation(ar304, storedEnglish), null);
  assert.deepEqual(localizedRequests, [
    [localizedPath, "en", null],
    [localizedPath, "ar", '"locale-en"'],
    [localizedPath, "en", '"locale-ar"'],
    [localizedPath, "en", '"locale-en"'],
    [localizedPath, "ar", '"locale-ar"'],
  ]);
  assert.equal(requests.length + localizedRequests.length, 18);
  console.log("304 exact language and tag: both variants retained; GET=18, no HTTP writes");
} finally {
  server.closeAllConnections();
  await new Promise(resolve => server.close(resolve));
}`;

const acceptedJobLab = `import assert from "node:assert/strict";
import { createServer } from "node:http";
import { once } from "node:events";

const jobs = new Map();
const requests = [];
let fault = null;
function reply(res, status, body, headers = {}) {
  res.writeHead(status, { "Content-Type": "application/json", ...headers });
  res.end(JSON.stringify(body));
}

const server = createServer((req, res) => {
  requests.push(req.method + " " + req.url);
  if (req.method === "POST" && req.url === "/jobs") {
    const jobId = "J" + (jobs.size + 1);
    jobs.set(jobId, "queued");
    return reply(res, 202, { jobId, status: "queued" },
      { Location: "/jobs/" + jobId });
  }
  const jobId = req.url?.slice("/jobs/".length);
  if (req.method !== "GET" || !req.url?.startsWith("/jobs/") ||
      !jobs.has(jobId)) return reply(res, 404, {});
  if (fault === "unavailable") return reply(res, 503, {});
  if (fault === "wrong-media") return reply(res, 200,
    { jobId, status: "ready" }, { "Content-Type": "text/plain" });
  if (fault === "array-status") return reply(res, 200, { jobId, status: ["ready"] });
  if (fault === "null-body") return reply(res, 200, null);
  if (fault === "malformed-json") {
    res.writeHead(200, { "Content-Type": "application/json" });
    return res.end("{");
  }
  if (fault === "missing-status") return reply(res, 200, { jobId });
  if (fault === "unknown-status") return reply(res, 200, { jobId, status: "finished" });
  if (fault === "inherited-key") return reply(res, 200, { jobId, status: "toString" });
  if (fault === "json-charset") return reply(res, 200,
    { jobId, status: jobs.get(jobId) },
    { "Content-Type": "application/json; charset=utf-8" });
  const returnedId = fault === "wrong-id" ? "J2" : jobId;
  return reply(res, 200, { jobId: returnedId, status: jobs.get(returnedId) });
});

server.listen(0, "127.0.0.1");
await once(server, "listening");
const base = "http://127.0.0.1:" + server.address().port;
const request = (path, method) => fetch(base + path, {
  method, signal: AbortSignal.timeout(5000)
});

async function submit() {
  const response = await request("/jobs", "POST");
  const body = await response.json();
  assert.equal(response.status, 202);
  assert.equal(response.ok, true);
  assert.match(body.jobId, /^J[1-9][0-9]*$/);
  assert.equal(response.headers.get("Location"), "/jobs/" + body.jobId);
  assert.equal(body.status, "queued");
  return { jobId: body.jobId, state: "ACCEPTED" };
}

async function readStatus(jobId) {
  const unknown = { jobId, state: "UNKNOWN" };
  try {
    const response = await request("/jobs/" + jobId, "GET");
    if (response.status !== 200) return unknown;
    // Fixed training contract: only JSON media type; not a full HTTP parser.
    const media = response.headers.get("Content-Type")?.split(";")[0].trim().toLowerCase();
    if (media !== "application/json") return unknown;
    const body = await response.json();
    if (body === null || typeof body !== "object" || Array.isArray(body)) return unknown;
    if (body.jobId !== jobId) return unknown;
    if (typeof body.status !== "string") return unknown;
    const states = { queued: "PENDING", ready: "READY", failed: "FAILED" };
    if (!Object.hasOwn(states, body.status)) return unknown;
    return { jobId, state: states[body.status] };
  } catch {
    return unknown;
  }
}

try {
  const first = await submit();
  assert.deepEqual(first, { jobId: "J1", state: "ACCEPTED" });
  assert.deepEqual(await readStatus(first.jobId), { jobId: "J1", state: "PENDING" });
  printState("J1", "202 accepted, 200 pending; not completed");
  // Simulate a worker transition explicitly, not as a side effect of GET.
  jobs.set("J1", "ready");
  assert.deepEqual(await readStatus(first.jobId), { jobId: "J1", state: "READY" });
  printState("J1", "200 ready status; file not checked");

  const second = await submit();
  assert.deepEqual(second, { jobId: "J2", state: "ACCEPTED" });
  jobs.set("J2", "failed");
  assert.deepEqual(await readStatus(second.jobId), { jobId: "J2", state: "FAILED" });
  printState("J2", "202 accepted, 200 failed status");

  const third = await submit();
  assert.deepEqual(third, { jobId: "J3", state: "ACCEPTED" });
  fault = "unavailable";
  assert.deepEqual(await readStatus(third.jobId), { jobId: "J3", state: "UNKNOWN" });
  printState("J3", "503 status unavailable; outcome unknown");
  fault = "wrong-id";
  assert.deepEqual(await readStatus(third.jobId), { jobId: "J3", state: "UNKNOWN" });
  printState("J3", "200 wrong job ID; outcome unknown");
  for (const invalid of ["wrong-media", "array-status", "null-body",
    "malformed-json", "missing-status", "unknown-status", "inherited-key"]) {
    fault = invalid;
    assert.deepEqual(await readStatus(third.jobId), { jobId: "J3", state: "UNKNOWN" },
      invalid + " must stay unknown");
    printState("J3", "200 " + invalid + "; outcome unknown");
  }
  fault = "json-charset";
  jobs.set("J3", "ready");
  assert.deepEqual(await readStatus(third.jobId), { jobId: "J3", state: "READY" });
  printState("J3", "same job read again: 200 JSON with charset, ready status; file not checked");

  assert.deepEqual(requests, [
    "POST /jobs", "GET /jobs/J1", "GET /jobs/J1",
    "POST /jobs", "GET /jobs/J2", "POST /jobs",
    "GET /jobs/J3", "GET /jobs/J3", "GET /jobs/J3", "GET /jobs/J3",
    "GET /jobs/J3", "GET /jobs/J3", "GET /jobs/J3", "GET /jobs/J3",
    "GET /jobs/J3", "GET /jobs/J3"
  ]);
  assert.deepEqual([...jobs], [["J1","ready"],["J2","failed"],["J3","ready"]]);
  console.log("POST=3, GET=13; no automatic resubmission");
} finally {
  await new Promise(resolve => server.close(resolve));
}
function printState(id, text) { console.log(id + ": " + text); }`;

const rateRetryLab = `import assert from "node:assert/strict";
import { createServer } from "node:http";

const ok = [200, null];
const rejected = (header) => [429, header];
const cases = [
  ["recover", [rejected("2"), ok], 5000, "ready", [0, 2100], 2200],
  ["too long", [rejected("8")], 5000, "budget", [0], 100],
  ["exact limit", [rejected("2")], 2100, "budget", [0], 100],
  ["finish at limit", [rejected("2"), ok], 2200, "ready", [0, 2100], 2200],
  ["finish too late", [rejected("2"), ok], 2150, "budget", [0, 2100], 2200],
  ["first reply too late", [ok], 50, "budget", [0], 100],
  ["second delay too long", [rejected("2"), rejected("3")],
    5000, "budget", [0, 2100], 2200],
  ["absent", [rejected(null)], 5000, "no_delay", [0], 100],
  ["date unsupported", [rejected("Wed, 21 Oct 2015 07:28:00 GMT")],
    5000, "no_delay", [0], 100],
  ["fraction invalid", [rejected("0.5")], 5000, "no_delay", [0], 100],
  ["repeated header", [rejected(["2", "3"])], 5000, "no_delay", [0], 100],
  ["huge delay", [rejected("9999999999999999")], 5000, "no_delay", [0], 100],
  ["zero repeatedly", [rejected("0"), rejected("0"), rejected("0")],
    5000, "attempt_limit", [0, 100, 200], 300],
  ["forbidden", [[403, null]], 5000, "http_error", [0], 100],
  ["forbidden after 429", [rejected("0"), [403, null]],
    5000, "http_error", [0, 100], 200],
  ["redirect", [[302, null]], 5000, "http_error", [0], 100],
  ["redirect after 429", [rejected("0"), [302, null]],
    5000, "http_error", [0, 100], 200],
];

let replies = [], starts = [], retryHeaders = [], now = 0, targetHits = 0;
const server = createServer((req, res) => {
  if (req.method === "GET" && req.url === "/training-redirect-target") {
    targetHits++;
    res.writeHead(200, {"Content-Type": "application/json"}).end(
      JSON.stringify([{ id: "E-01" }]));
    return;
  }
  if (req.method !== "GET" || req.url !== "/catalog") {
    res.writeHead(405).end();
    return;
  }
  const planned = replies[starts.length];
  starts.push(now);
  if (!planned) {
    res.writeHead(500).end();
    return;
  }
  const [status, header] = planned;
  res.writeHead(status, {
    "Content-Type": "application/json", "Cache-Control": "no-store",
    ...(header === null ? {} : { "Retry-After": header }),
    ...(status === 302 ? { Location: "/training-redirect-target" } : {}),
  });
  res.end(JSON.stringify(status === 200 ? [{ id: "E-01" }] : { error: status }));
});

try {
  await new Promise((resolve, reject) => {
    server.once("error", reject);
    server.listen(0, "127.0.0.1", resolve);
  });
  const url = "http://127.0.0.1:" + server.address().port + "/catalog";

  async function load(budget, signal, pause = async () => {}) {
    // Simulated time only: every real request costs 100 virtual ms.
    // No sleeping, no actual end-to-end deadline measurement.
    for (let attempt = 1; attempt <= 3; attempt++) {
      if (signal?.aborted) return "cancelled";
      if (now >= budget) return "budget";
      const reply = await fetch(url, { redirect: "manual", signal: AbortSignal.timeout(5000) });
      const body = await reply.text();
      now += 100;
      if (signal?.aborted) return "cancelled";
      // The response must finish within the budget, not just start in it.
      // This fixture allows completion exactly at the limit.
      if (now > budget) return "budget";
      if (reply.status === 200) {
        assert.deepEqual(JSON.parse(body), [{ id: "E-01" }]);
        return "ready";
      }
      if (reply.status !== 429) return "http_error";
      if (attempt === 3) return "attempt_limit";

      const raw = reply.headers.get("retry-after");
      retryHeaders.push(raw);
      // This limited exercise supports one decimal-seconds value only.
      if (raw === null || !/^[0-9]+$/.test(raw)) return "no_delay";
      const delay = Number(raw) * 1000;
      if (!Number.isSafeInteger(delay)) return "no_delay";
      if (now + delay >= budget) return "budget";
      await pause(delay); // Test gate or immediate virtual release, not a timer.
      if (signal?.aborted) return "cancelled";
      now += delay; // Advance fixture clock, not a real wait.
    }
    throw new Error("unreachable");
  }

  for (const [label, sequence, budget, expected, times, end] of cases) {
    replies = sequence;
    starts = [];
    retryHeaders = [];
    now = 0;
    targetHits = 0;
    const result = await load(budget);
    if (label === "repeated header") {
      // Two actual response header fields combine in Fetch.
      assert.deepEqual(retryHeaders, ["2, 3"], "repeated header received");
    }
    assert.equal(result, expected, label + " outcome");
    assert.equal(targetHits, 0, label + " unexpected redirect GET");
    assert.deepEqual(starts, times, label + " starts");
    assert.equal(now, end, label + " clock");
    console.log(label + ": " + result + " | GET " + starts.join(",") + " | end " + now);
  }
  // Independent cancellation scenarios: no active transport is aborted.
  function resetCancellationFixture() {
    replies = [rejected("2"), ok];
    starts = [];
    retryHeaders = [];
    now = 0;
    targetHits = 0;
  }
  resetCancellationFixture();
  const already = new AbortController();
  already.abort();
  const preCancelled = await load(5000, already.signal);
  assert.equal(preCancelled, "cancelled", "pre-cancel outcome");
  assert.deepEqual(starts, [], "pre-cancel starts");
  assert.equal(now, 0);
  console.log("pre-cancel: cancelled | GET none | end 0");

  for (const label of ["during wait", "release then cancel"]) {
    resetCancellationFixture();
    const controller = new AbortController();
    let enterWait, releaseWait;
    const entered = new Promise(resolve => { enterWait = resolve; });
    const waiting = new Promise(resolve => { releaseWait = resolve; });
    let pendingDelay;
    async function controlledPause(delay) {
      pendingDelay = delay;
      const signal = controller.signal;
      // Real asynchronous coordination, not measured wall-time delay.
      let listener;
      const aborted = new Promise(resolve => {
        listener = resolve;
        if (signal.aborted) resolve();
        else signal.addEventListener("abort", listener, { once: true });
      });
      enterWait();
      try { await Promise.race([waiting, aborted]); }
      finally { signal.removeEventListener("abort", listener); }
    }
    const job = load(5000, controller.signal, controlledPause);
    await entered;
    assert.equal(pendingDelay, 2000, label + " requested delay");
    assert.deepEqual(starts, [0], label + " first request only");
    if (label === "release then cancel") releaseWait();
    controller.abort();
    const result = await job;
    assert.equal(result, "cancelled", label + " outcome");
    assert.deepEqual(starts, [0], label + " starts");
    assert.equal(now, 100, label + " clock");
    assert.deepEqual(retryHeaders, ["2"], label + " header");
    assert.equal(targetHits, 0);
    console.log(label + ": cancelled | GET 0 | end 100");
  }

  // Separate anti-example: one default Fetch follows a local 302.
  // This is not a bounded load and does not advance the virtual clock.
  replies = [[302, null]];
  starts = [];
  targetHits = 0;
  now = 0;
  const weak = await fetch(url, { signal: AbortSignal.timeout(5000) });
  const weakBody = await weak.json();
  assert.equal(weak.status, 200, "default redirect status");
  assert.equal(weak.redirected, true, "default redirect flag");
  assert.equal(new URL(weak.url).pathname, "/training-redirect-target");
  assert.deepEqual(weakBody, [{ id: "E-01" }]);
  assert.deepEqual(starts, [0]);
  assert.equal(targetHits, 1, "default redirect target hits");
  console.log("default redirect: one Fetch, catalog GET=1, target GET=1, status=200");
  console.log("Actual loopback replies, virtual clock; provider and real delay NOT RUN");
} finally {
  server.closeAllConnections();
  await new Promise(resolve => server.close(resolve));
}`;

const responseContractLab = `import assert from "node:assert/strict";
import { createServer } from "node:http";
import { once } from "node:events";

const json = (data) => [200, "application/json", JSON.stringify(data)];
const fixtures = {
  "/zero": json({ id: "BH-01", availableCount: 0 }),
  "/extra": json({ id: "BH-01", availableCount: 2, internal: "fixture" }),
  "/other": json({ id: "BH-02", availableCount: 2 }),
  "/string": json({ id: "BH-01", availableCount: "2" }),
  "/negative": json({ id: "BH-01", availableCount: -1 }),
  "/fractional-count": json({ id: "BH-01", availableCount: 2.5 }),
  // Raw JSON avoids rounding the large number before sending it.
  "/unsafe-count": [200, "application/json", '{"id":"BH-01","availableCount":9007199254740993}'],
  "/long-numeric-id": [200, "application/json", '{"id":9007199254740993,"availableCount":2}'],
  "/long-wrong-text-id": json({ id: "9007199254740992", availableCount: 2 }),
  "/long-correct-text-id": json({ id: "9007199254740993", availableCount: 2 }),
  "/missing-count": json({ id: "BH-01" }),
  "/array": json([{ id: "BH-01", availableCount: 2 }]),
  "/plain": [200, "text/plain", '{"id":"BH-01","availableCount":2}'],
  "/login": [200, "text/html", "<h1>Fixture login page</h1>"],
  "/bad": [200, "application/json", "{"],
  "/no-content": [204, "application/json", ""],
  "/missing": [404, "application/json", '{"error":"not found"}'],
};
const seen = [];
const server = createServer((req, res) => {
  seen.push(req.url);
  assert.equal(req.method, "GET");
  if (req.url === "/redirect-html" || req.url === "/redirect-json") {
    res.writeHead(302, { Location: req.url === "/redirect-html" ? "/login" : "/extra" });
    return res.end();
  }
  const [status, type, raw] = fixtures[req.url];
  res.writeHead(status, { "Content-Type": type });
  res.end(raw);
});

const failed = reason => ({ kind: "failed", reason });
const ready = (availableCount, id = "BH-01") => ({ kind: "ready", item: { id, availableCount } });

try {
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  const origin = "http://127.0.0.1:" + server.address().port;

  async function read(path, expectedId) {
    let response;
    try {
      response = await fetch(origin + path, {
        redirect: "error", signal: AbortSignal.timeout(5000)
      });
    } catch {
      // This failure alone does not reveal the cause (redirect, network, timeout).
      return failed("FETCH_FAILED");
    }
    if (response.status !== 200) {
      await response.body?.cancel();
      return failed("HTTP_" + response.status);
    }
    const media = response.headers.get("content-type")?.split(";")[0].trim().toLowerCase();
    if (media !== "application/json") {
      await response.body?.cancel();
      return failed("MEDIA");
    }
    let data;
    try { data = await response.json(); }
    catch { return failed("BODY_UNREADABLE"); }
    if (!data || typeof data !== "object" || Array.isArray(data) ||
        typeof data.id !== "string" || !Number.isSafeInteger(data.availableCount) ||
        data.availableCount < 0) return failed("SHAPE");
    if (data.id !== expectedId) return failed("IDENTITY");
    return { kind: "ready", item: { id: data.id, availableCount: data.availableCount } };
  }

  // Diagnostic only: no credentials; both redirects stay on this local server.
  for (const [path, final, type] of [
    ["/redirect-html", "/login", "text/html"],
    ["/redirect-json", "/extra", "application/json"],
  ]) {
    const start = seen.length;
    const reply = await fetch(origin + path);
    assert.equal(reply.status, 200);
    assert.equal(reply.redirected, true);
    assert.equal(reply.url, origin + final);
    assert.equal(reply.headers.get("content-type"), type);
    await reply.text();
    assert.deepEqual(seen.slice(start), [path, final]);
    console.log("default follow: " + path + " -> " + final + " 200");
  }

  const cases = [
    ["/zero", ready(0)], ["/extra", ready(2)],
    ["/other", failed("IDENTITY")], ["/string", failed("SHAPE")],
    ["/negative", failed("SHAPE")], ["/fractional-count", failed("SHAPE")],
    ["/unsafe-count", failed("SHAPE")], ["/missing-count", failed("SHAPE")],
    ["/long-numeric-id", failed("SHAPE"), "9007199254740993"],
    ["/long-wrong-text-id", failed("IDENTITY"), "9007199254740993"],
    ["/long-correct-text-id", ready(2, "9007199254740993"), "9007199254740993"],
    ["/array", failed("SHAPE")], ["/plain", failed("MEDIA")],
    ["/login", failed("MEDIA")], ["/bad", failed("BODY_UNREADABLE")],
    ["/no-content", failed("HTTP_204")], ["/missing", failed("HTTP_404")],
    ["/redirect-html", failed("FETCH_FAILED")], ["/redirect-json", failed("FETCH_FAILED")],
  ];
  for (const [path, expected, expectedId = "BH-01"] of cases) {
    const start = seen.length;
    const value = await read(path, expectedId);
    assert.deepEqual(value, expected, path);
    // In particular the strict client never follows the redirect.
    assert.deepEqual(seen.slice(start), [path], path + " trace");
    console.log(path + ": " + (value.kind === "ready" ? "ready " + value.item.availableCount : value.reason));
  }
  console.log("Actual loopback GET only; project API, browser CORS and storage NOT RUN");
} finally {
  server.closeAllConnections();
  await new Promise(resolve => server.close(resolve));
}`;

const responseBodyLab = `import assert from "node:assert/strict";
import { createServer } from "node:http";
import { once } from "node:events";
import { gzipSync } from "node:zlib";

const body = '{"id":"BH-01","availableCount":0}';
const replacementNote = "A" + String.fromCodePoint(0xfffd) + "B";
const malformedBytes = Buffer.concat([
  Buffer.from('{"id":"BH-01","availableCount":0,"note":"A'),
  Buffer.from([0xff]),
  Buffer.from('B"}')
]);
const literalBytes = Buffer.from(JSON.stringify({
  id: "BH-01", availableCount: 0, note: replacementNote
}));
const budget = 64; // tiny synthetic example, not a production limit
const exactBody = body.padEnd(budget, " ");
const overBody = body.padEnd(budget + 1, " ");
const unicodeBody = JSON.stringify({
  id: "BH-01", availableCount: 0, note: "ك".repeat(20)
});
const expandedBody = body.padEnd(256, " ");
const gzipBody = gzipSync(expandedBody);
let pending, boundedPending, callerPending;
const seen = [];
const server = createServer((req, res) => {
  seen.push(req.url);
  assert.equal(req.method, "GET");
  if (req.url === "/no-headers") {
    req.socket.destroy();
    return;
  }
  if (req.url === "/incomplete") {
    res.writeHead(200, {
      "Content-Type": "application/json",
      "Content-Length": Buffer.byteLength(body) + 5
    });
    // A complete-looking JSON prefix, but HTTP declares more bytes.
    pending = res;
    res.write(body);
    return;
  }
  if (req.url === "/caller-abort" || req.url === "/caller-complete") {
    res.writeHead(200, {
      "Content-Type": "application/json",
      "Content-Length": Buffer.byteLength(body) + 1
    });
    callerPending = res;
    // Complete-looking JSON prefix; final whitespace withheld until release.
    res.write(body);
    return;
  }
  if (req.url === "/bound-exact") {
    res.writeHead(200, { "Content-Type": "application/json", "Content-Length": budget });
    return res.end(exactBody);
  }
  if (req.url === "/bound-chunked") {
    res.writeHead(200, { "Content-Type": "application/json" });
    // Hold the second part until the fixture client has retained the first 40.
    // The client still does not assume a one-to-one write/read chunk mapping.
    boundedPending = res;
    res.write(overBody.slice(0, 40));
    return;
  }
  if (req.url === "/bound-unicode") {
    res.writeHead(200, { "Content-Type": "application/json" });
    return res.end(unicodeBody);
  }
  if (req.url === "/bound-gzip") {
    res.writeHead(200, { "Content-Type": "application/json",
      "Content-Encoding": "gzip", "Content-Length": gzipBody.byteLength });
    return res.end(gzipBody);
  }
  const raw = req.url === "/invalid" ? "{" :
    req.url === "/invalid-utf8" ? malformedBytes :
    req.url === "/literal-replacement" ? literalBytes : body;
  res.writeHead(200, {
    "Content-Type": "application/json",
    "Content-Length": Buffer.byteLength(raw)
  });
  res.end(raw);
});

try {
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  const origin = "http://127.0.0.1:" + server.address().port;
  async function read(path) {
    let reply;
    try {
      reply = await fetch(origin + path, {
        signal: AbortSignal.timeout(5000), redirect: "error"
      });
    } catch {
      return { stage: "FETCH_FAILED", status: null };
    }
    const status = reply.status;
    // Test fixture only: close after the client has received headers.
    if (path === "/incomplete") {
      assert.ok(pending);
      pending.destroy();
      pending = undefined;
    }
    let bytes;
    try {
      bytes = await reply.arrayBuffer();
    } catch {
      return { stage: "BODY_FAILED", status };
    }
    let raw;
    try {
      raw = new TextDecoder("utf-8", { fatal: true }).decode(bytes);
    } catch {
      return { stage: "ENCODING_FAILED", status };
    }
    let item;
    try {
      item = JSON.parse(raw);
    } catch {
      return { stage: "INVALID_JSON", status };
    }
    if (status !== 200 || !item || item.id !== "BH-01" ||
        !Number.isSafeInteger(item.availableCount) || item.availableCount < 0 ||
        (Object.hasOwn(item, "note") && typeof item.note !== "string")) {
      return { stage: "CONTRACT_FAILED", status };
    }
    const result = { stage: "READY", status, id: item.id, count: item.availableCount };
    return Object.hasOwn(item, "note") ? { ...result, note: item.note } : result;
  }

  // Response.text() can replace invalid bytes with the same character
  // that a source might deliberately encode in a valid string.
  const looseTexts = [];
  for (const path of ["/invalid-utf8", "/literal-replacement"]) {
    const reply = await fetch(origin + path, { signal: AbortSignal.timeout(5000) });
    assert.equal(reply.status, 200);
    const text = await reply.text();
    assert.equal(JSON.parse(text).note, replacementNote);
    looseTexts.push(text);
  }
  assert.equal(looseTexts[0], looseTexts[1]);
  assert.notDeepEqual(malformedBytes, literalBytes);
  console.log("text(): same valid JSON string from different bytes");
  const cases = [
    ["/complete", { stage: "READY", status: 200, id: "BH-01", count: 0 }],
    ["/invalid", { stage: "INVALID_JSON", status: 200 }],
    ["/incomplete", { stage: "BODY_FAILED", status: 200 }],
    ["/no-headers", { stage: "FETCH_FAILED", status: null }],
    ["/invalid-utf8", { stage: "ENCODING_FAILED", status: 200 }],
    ["/literal-replacement", { stage: "READY", status: 200, id: "BH-01",
      count: 0, note: replacementNote }]
  ];
  for (const [path, expected] of cases) {
    const actual = await read(path);
    assert.deepEqual(actual, expected, path);
    console.log(path, JSON.stringify(actual));
  }
  assert.deepEqual(seen, ["/invalid-utf8", "/literal-replacement",
    ...cases.map(([path]) => path)]);

  // Three fresh GETs return the same small, incomplete JSON *syntax*,
  // with the complete declared HTTP body. No consumer retries it.
  const consumed = await fetch(origin + "/invalid", { signal: AbortSignal.timeout(5000) });
  assert.equal(consumed.status, 200);
  assert.equal(consumed.bodyUsed, false);
  await assert.rejects(consumed.json(), { name: "SyntaxError" });
  assert.equal(consumed.bodyUsed, true);
  await assert.rejects(consumed.text(), { name: "TypeError" });
  assert.throws(() => consumed.clone(), { name: "TypeError" });
  assert.equal(seen.length, 9);
  console.log("failed json(): bodyUsed=true; text() and late clone reject");

  const original = await fetch(origin + "/invalid", { signal: AbortSignal.timeout(5000) });
  const duplicate = original.clone(); // Before consuming either small body.
  assert.equal(original.bodyUsed, false);
  assert.equal(duplicate.bodyUsed, false);
  await assert.rejects(original.json(), { name: "SyntaxError" });
  assert.equal(original.bodyUsed, true);
  assert.equal(duplicate.bodyUsed, false);
  const duplicateText = await duplicate.text();
  assert.equal(duplicateText, "{");
  assert.equal(duplicate.bodyUsed, true);
  assert.equal(seen.length, 10);
  console.log("early clone: second consumer sees the same invalid text, no extra GET");

  const readOnce = await fetch(origin + "/invalid", { signal: AbortSignal.timeout(5000) });
  const capturedBytes = await readOnce.arrayBuffer();
  const capturedText = new TextDecoder("utf-8", { fatal: true }).decode(capturedBytes);
  assert.equal(capturedText, "{");
  assert.throws(() => JSON.parse(capturedText), { name: "SyntaxError" });
  assert.equal(capturedText, "{"); // Still available locally after parse failure.
  assert.equal(readOnce.bodyUsed, true);
  await assert.rejects(readOnce.text(), { name: "TypeError" });
  assert.deepEqual(seen, ["/invalid-utf8", "/literal-replacement",
    ...cases.map(([path]) => path), "/invalid", "/invalid", "/invalid"]);
  console.log("read once: captured text survives parse failure; 11 GET total");
  // Retain only up to the agreed decoded-body budget, not an unlimited
  // arrayBuffer. This is an application limit, not a total memory guarantee.
  async function boundedRead(path) {
    const reply = await fetch(origin + path, { signal: AbortSignal.timeout(5000) });
    const headerLength = reply.headers.get("content-length");
    const coding = reply.headers.get("content-encoding");
    assert.equal(reply.status, 200);
    const reader = reply.body.getReader();
    let total = 0;
    const chunks = [];
    try {
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        if (total + value.byteLength > budget) {
          await reader.cancel("decoded body budget exceeded");
          return { stage: "TOO_LARGE", headerLength, coding };
        }
        chunks.push(value);
        total += value.byteLength;
        // Fixture barrier only: both parts are smaller than the budget.
        if (path === "/bound-chunked" && total === 40 && boundedPending) {
          boundedPending.end(overBody.slice(40));
          boundedPending = undefined;
        }
      }
    } finally {
      reader.releaseLock();
    }
    const bytes = Buffer.concat(chunks, total);
    const item = JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(bytes));
    assert.equal(item.id, "BH-01");
    assert.equal(item.availableCount, 0);
    return { stage: "READY", headerLength, coding, bytes: total };
  }

  assert.equal(Buffer.byteLength(exactBody), budget);
  assert.equal(Buffer.byteLength(overBody), budget + 1);
  assert.ok(unicodeBody.length < budget);
  assert.ok(Buffer.byteLength(unicodeBody) > budget);
  assert.ok(gzipBody.byteLength < budget && Buffer.byteLength(expandedBody) > budget);
  const exact = await boundedRead("/bound-exact");
  assert.deepEqual(exact, { stage: "READY", headerLength: String(budget), coding: null, bytes: budget });
  console.log("exact byte budget: READY 64 bytes");
  const over = await boundedRead("/bound-chunked");
  assert.deepEqual(over, { stage: "TOO_LARGE", headerLength: null, coding: null });
  console.log("chunked no Content-Length: 40 + 25 bytes, TOO_LARGE");
  const unicode = await boundedRead("/bound-unicode");
  assert.deepEqual(unicode, { stage: "TOO_LARGE", headerLength: null, coding: null });
  console.log("Unicode characters below budget, UTF-8 bytes above: TOO_LARGE");
  const compressed = await boundedRead("/bound-gzip");
  assert.deepEqual(compressed, { stage: "TOO_LARGE", headerLength: String(gzipBody.byteLength), coding: "gzip" });
  console.log("gzip Content-Length below budget, decoded bytes above: TOO_LARGE");
  assert.deepEqual(seen.slice(11), ["/bound-exact", "/bound-chunked", "/bound-unicode", "/bound-gzip"]);
  assert.equal(seen.length, 15);
  console.log("15 GET total; bounded reads do not retry");
  // Caller cancellation is different from /incomplete's server closure.
  const published = [];
  for (const path of ["/caller-complete", "/caller-abort"]) {
    const start = seen.length;
    const caller = new AbortController();
    const reply = await fetch(origin + path, {
      signal: AbortSignal.any([caller.signal, AbortSignal.timeout(5000)]),
      redirect: "error"
    });
    const status = reply.status;
    assert.equal(status, 200);
    assert.equal(reply.headers.get("content-length"), String(Buffer.byteLength(body) + 1));
    assert.equal(reply.bodyUsed, false);
    assert.ok(callerPending && !callerPending.writableEnded);
    const before = [...published];
    async function consume() {
      let raw;
      try { raw = await reply.text(); }
      catch (error) {
        assert.equal(error.name, "AbortError");
        assert.equal(caller.signal.aborted, true);
        return { stage: "BODY_CANCELLED", status };
      }
      assert.equal(raw, body + " ");
      const item = JSON.parse(raw);
      assert.deepEqual(item, { id: "BH-01", availableCount: 0 });
      published.push(item);
      return { stage: "READY", status, id: item.id, count: item.availableCount };
    }
    const reading = consume();
    assert.equal(reply.bodyUsed, true);
    assert.deepEqual(published, before);
    assert.equal(callerPending.writableEnded, false);
    if (path === "/caller-abort") caller.abort();
    else callerPending.end(" ");
    const result = await reading;
    assert.equal(reply.status, 200); // Already-observed headers remain evidence.
    assert.deepEqual(seen.slice(start), [path]);
    if (path === "/caller-abort") {
      assert.deepEqual(result, { stage: "BODY_CANCELLED", status: 200 });
      assert.deepEqual(published, before, "cancel must not publish any result");
      assert.equal(callerPending.writableEnded, false);
      callerPending.destroy(); // Explicit fixture cleanup, not server-work proof.
    } else {
      assert.deepEqual(result, { stage: "READY", status: 200, id: "BH-01", count: 0 });
      assert.deepEqual(published, [...before, { id: "BH-01", availableCount: 0 }]);
    }
    callerPending = undefined;
    console.log(path, JSON.stringify(result));
  }
  assert.deepEqual(published, [{ id: "BH-01", availableCount: 0 }]);
  assert.deepEqual(seen.slice(15), ["/caller-complete", "/caller-abort"]);
  assert.equal(seen.length, 17);
  console.log("17 GET total; caller cancellation kept status, did not publish or retry");
  console.log("Actual loopback reads only; project API and storage NOT RUN");
} finally {
  pending?.destroy();
  boundedPending?.destroy();
  callerPending?.destroy();
  server.closeAllConnections();
  await new Promise(resolve => server.close(resolve));
}`;

export const topic45FrontendApiHtml = `
<section id="topic-45-frontend-api-integration" class="topic-section">
  <div class="step-badge-group">
    <span class="stage-tag">الموضوع 45 · تكامل الواجهة والخادم</span>
    <span class="step-pill">استبدال البيانات التمثيلية بعقد API فعلي</span>
  </div>
  <div class="step-header">
    <div class="step-title-wrap">
      <h2 class="step-title">ربط Frontend مع Backend: الطلبات والجلسات والأخطاء</h2>
      <div class="step-subtitle">اربط ميزة واحدة في مشروعك بعقد الخادم الموثق، وأظهر نتيجة الطلب وحالاته بصدق</div>
    </div>
  </div>

  <div class="callout info my-6">
    <div class="callout-header"><span class="callout-icon">🧭</span><span>ابدأ من العقد المعتمد</span></div>
    <p class="leading-7">هذا الموضوع يربط واجهة مشروعك أنت بخادمه. مرجع أسماء المسارات والحقول والردود هو <code>docs/API_CONTRACTS.md</code> ومصفوفة الأدوار في <code>docs/PERMISSIONS_MATRIX.md</code>، بعد مطابقتها مع تنفيذ الخادم الذي تشغله. لا تنشئ مسارًا أو حقلًا أو شكل خطأ من التخمين، ولا تعتبر بيانات Mock طلبًا حقيقيًا. هذه المادة لا تضيف API أو Backend إلى الموقع التعليمي.</p>
  </div>

  <div class="content-block">
    <h3 class="text-xl font-black text-[var(--text-main)] mb-3">1. قبل كتابة طلب الشبكة: طابق الطرفين</h3>
    <p class="leading-8 text-[var(--text-muted)]">اختر رحلة واحدة اكتملت واجهتها وقواعدها في PRD وSRS. قارن عقد البيانات المؤقت الذي استخدمته الواجهة في <code>docs/FRONTEND_DATA_CONTRACTS.md</code> مع عقد API: المسار، الطريقة، أسماء الحقول وأنواعها، الحقول المطلوبة، غلاف الاستجابة إن وجد، الترقيم، رموز HTTP، شكل الخطأ، وآلية المصادقة. إذا اختلفت وثائق الواجهة والخادم، سجّل التعارض ثم حدّث الطرفين قبل ربطهما.</p>
    <p class="leading-8 text-[var(--text-muted)]">وثيقة OpenAPI أو Swagger مفيدة لاكتشاف العقد، لكنها لا تثبت وحدها أن الخادم الذي يعمل يطابق الوثيقة. افحص إصدار العقد والتنفيذ الفعلي وبيئة الاختبار؛ لا تستخدم ردًا التقطته من بيانات تمثيلية على أنه رد الخادم.</p>
    ${copyableCode(contractWorksheet, 'نسخ ورقة مطابقة عقد API', 'قالب توثيق العقد · غيّر العناصر الوصفية وفق عقد مشروعك')}
  </div>

  ${renderIntegrationDecisionGuide()}

  <section class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 sm:p-5" aria-labelledby="integration-calendar-form-proof">
    <h4 id="integration-calendar-form-proof" class="text-lg font-black">اختبر النموذج: هل تغيّر يوم الموعد في المتصفح؟</h4>
    <p class="mt-2 leading-7">في موضوع 40 فرّقنا بين اليوم التقويمي ولحظة الحفظ. هون الرد التدريبي يحتوي <code dir="ltr">dueDate</code> بقيمة <bdi dir="ltr"><code>2027-01-02</code></bdi> و<code dir="ltr">savedAt</code> بقيمة <bdi dir="ltr"><code class="break-all">2027-01-02T00:30:00+02:00</code></bdi>. لو حوّلنا اليوم إلى <code dir="ltr">new Date("2027-01-02")</code> ثم عرضناه بتوقيت المتصفح، نكون افترضنا لحظة عند منتصف الليل UTC، وقد يظهر يوم سابق.</p>
    <p class="mt-2 leading-7">انسخ المقطع كاملًا إلى ملف جديد <code dir="ltr">calendar_form.html</code> وافتحه في متصفحك. هذا نموذج محلي يملأ حقل التاريخ مباشرة بالقيمة الأصلية، ويعرض لحظة الحفظ بتوقيت المتصفح. زر المعاينة يبني JSON فقط ولا يرسل شيئًا. جرّب التاريخ الأصلي ثم غيّره إلى <bdi dir="ltr"><code>2027-01-03</code></bdi> واضغط المعاينة مرة ثانية.</p>
    ${copyableCode(calendarFormLab, 'نسخ نموذج التاريخ المحلي', 'HTML · calendar_form.html')}
    <details class="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-2 sm:p-3">
      <summary class="min-h-[44px] cursor-pointer py-2 font-bold focus-visible:outline-2 focus-visible:outline-offset-2">قارن النتائج المتوقعة في منطقتين</summary>
      <div class="mt-2 grid gap-2 sm:grid-cols-2">
        <div class="min-w-0 rounded-lg border border-[var(--border-color)] p-2"><strong dir="ltr" class="block break-all text-left">America/Los_Angeles</strong><p class="mt-1 text-sm leading-7">العرض الخاطئ لليوم: <bdi dir="ltr"><code>01/01/2027</code></bdi> · لحظة الحفظ: <bdi dir="ltr"><code>01/01/2027 14:30</code></bdi>.</p></div>
        <div class="min-w-0 rounded-lg border border-[var(--border-color)] p-2"><strong dir="ltr" class="block break-all text-left">Asia/Tokyo</strong><p class="mt-1 text-sm leading-7">العرض الخاطئ للنوع: <bdi dir="ltr"><code>02/01/2027</code></bdi> (مصادفةً نفس اليوم) · لحظة الحفظ: <bdi dir="ltr"><code>02/01/2027 07:30</code></bdi>.</p></div>
      </div>
      <p class="mt-2 leading-7">قيمة الحقل قبل التعديل ومعاينة JSON الأصلية يجب أن تبقيا بنفس اليوم في المنطقتين. بعد اختيار اليوم الثالث، المعاينة تصبح القيمة المعدّلة؛ بعد إفراغ الحقل المطلوب يجب أن تظهر رسالة <code dir="ltr">Date required</code> بدل JSON.</p>
      <pre dir="ltr" class="mt-2 whitespace-pre-wrap break-words text-left text-sm leading-6" aria-label="معاينة جسم النموذج المتوقعة">{"dueDate":"2027-01-02"}
{"dueDate":"2027-01-03"}
Date required</pre>
    </details>
    <p class="mt-3 text-sm leading-7">اختبر في مشروعك قيمة الرد، قيمة الحقل، الجسم المرسل فعلًا، والقراءة التالية في منطقتين مختلفتين. إذا نجح العرض في منطقتك فقط، فهذا لا يثبت صحة النوع. المثال يفترض صلاحية الرد التمثيلي ويختبر العرض والمعاينة فقط، لا API أو حفظًا أو صلاحيات. المنطقة المعروضة هنا منطقة المشاهد؛ إذا احتاج المشروع منطقة عمل محددة، وثّقها. <a href="/learn/backend-architecture-api-contracts#api-calendar-date-proof" class="underline">ارجع لعقد التاريخ في الموضوع 40</a> · <a href="https://tc39.es/ecma262/multipage/numbers-and-dates.html#sec-date.parse" class="underline">مرجع ECMAScript لتحليل التاريخ</a> · <a href="https://html.spec.whatwg.org/multipage/input.html#date-state-(type=date)" class="underline">مرجع حقل التاريخ في HTML</a>.</p>
    <!-- reader-example-return:integration-calendar-form-proof -->
  </section>

  <div class="content-block mt-8">
    <h3 class="text-xl font-black text-[var(--text-main)] mb-3">2. الجلسة وإثبات الهوية والصلاحية مفاهيم مختلفة</h3>
    <ul class="list-disc list-inside space-y-2 text-sm sm:text-base leading-7 text-[var(--text-muted)] pr-4 mt-3">
      <li><strong>جلسة Cookie:</strong> يحتفظ الخادم بحالة تسجيل الدخول، ويرسل متصفح المستخدم ملف الارتباط وفق النطاق وخصائصه. يرسل <code>fetch</code> ملفات الارتباط ذات الأصل نفسه افتراضيًا؛ أما الطلب عبر أصل مختلف فيحتاج إعداد <code>credentials: 'include'</code> إذا كان العقد يتطلبه، وإعداد CORS صريحًا على الخادم يسمح بالأصل والاعتمادات. هذا لا يتجاوز <code>SameSite</code> أو <code>Secure</code> أو سياسة CSRF. لا تقرأ Cookie من JavaScript إذا كانت <code>HttpOnly</code>.</li>
      <li><strong>Bearer token:</strong> أرسل ترويسة <code>Authorization: Bearer …</code> فقط إذا كان عقد المصادقة يحددها. مصدر الرمز وتجديده ومكان حفظه جزء من تصميم الأمان المعتمد؛ لا تفترض <code>localStorage</code> ولا تطبع الرمز في السجلات.</li>
      <li><strong>Authorization:</strong> تسجيل الدخول يثبت هوية الجلسة أو الرمز؛ الخادم يقرر هل يحق لتلك الهوية تنفيذ العملية وعلى هذا المورد. إخفاء زر في الواجهة تحسين للتجربة، ولا يحل محل فحص الصلاحية في الخادم.</li>
    </ul>
    <div class="overflow-x-auto my-4">
      <table class="min-w-full text-xs sm:text-sm border-collapse text-right">
        <thead><tr class="border-b border-[var(--border-color)] bg-[var(--bg-card-subtle)]"><th class="p-3">الحالة</th><th class="p-3">المعنى الشائع</th><th class="p-3">استجابة الواجهة</th></tr></thead>
        <tbody class="divide-y divide-[var(--border-color)] text-[var(--text-muted)]">
          <tr><td class="p-3 font-mono" dir="ltr">401</td><td class="p-3">جلسة أو اعتماد مفقود أو غير صالح وفق العقد.</td><td class="p-3">اعرض انتهاء الجلسة أو اطلب تسجيل الدخول من جديد؛ لا تعرضها كأنها مشكلة صلاحية الدور.</td></tr>
          <tr><td class="p-3 font-mono" dir="ltr">403</td><td class="p-3">هوية معروفة لكن العملية غير مسموحة لها وفق العقد.</td><td class="p-3">اعرض رفضًا مفهومًا ولا تعاود الطلب آليًا مع الاعتماد نفسه.</td></tr>
          <tr><td class="p-3 font-mono" dir="ltr">404</td><td class="p-3">المورد غير متاح وفق العقد.</td><td class="p-3">اعرض رسالة لا تكشف وجود مورد مخفي أو تفاصيل داخلية.</td></tr>
          <tr><td class="p-3 font-mono" dir="ltr">409</td><td class="p-3">تعارض مع الحالة الحالية للمورد.</td><td class="p-3">اشرح ما تغيّر واتبع طريقة حل التعارض الموثقة، لا تُعلّم حقلًا صالحًا بالخطأ.</td></tr>
          <tr><td class="p-3 font-mono" dir="ltr">422</td><td class="p-3">المحتوى مفهوم نحويًا لكن لا يمكن معالجة تعليماته.</td><td class="p-3">إذا عيّن العقد حقلًا بعينه، اذكره واربط به شرح الخطأ؛ ليست كل حالات 422 خطأ حقل.</td></tr>
          <tr><td class="p-3 font-mono" dir="ltr">5xx / network error</td><td class="p-3">فشل خادم أو تعذر الوصول إليه؛ ليس فشل تحقق من مدخل المستخدم.</td><td class="p-3">احتفظ بالمدخلات. في طلب كتابة، تحقّق من النتيجة قبل اقتراح إعادة الإرسال.</td></tr>
        </tbody>
      </table>
    </div>
    <p class="text-sm leading-7 text-[var(--text-muted)]">قد يستخدم عقد موثق <code>404</code> لإخفاء وجود مورد غير مسموح بعرضه، أو يعرّف رموزًا مختلفة. اعرض المعنى المكتوب للعقد الفعلي؛ لا تفرض الجدول الشائع على الخادم إذا كانت مواصفته الصحيحة مختلفة.</p>
  </div>

  <div class="content-block mt-8">
    <h3 class="text-xl font-black text-[var(--text-main)] mb-3">3. اربط حالة الطلب بحالة واجهة مرئية</h3>
    <ol class="list-decimal list-inside space-y-2 text-sm sm:text-base leading-7 text-[var(--text-muted)] pr-4 mt-3">
      <li>اقرأ إعداد عنوان API من إعداد بيئة العميل المناسب؛ عنوان API العام ليس سرًا، لكن مفاتيح الخادم وكلمات المرور لا تذهب إلى حزمة المتصفح.</li>
      <li>نفّذ طلبًا واحدًا من ميزة واحدة، مستخدمًا الطريقة والحقول والرؤوس وآلية الاعتماد المحددة في العقد. لا ترسل جسمًا لطلب لا يعرّف جسمًا.</li>
      <li>ميّز بين انتظار الطلب، والاستجابة الناجحة، ونجاح بلا نتائج، وخطأ HTTP وفق العقد، وتعذر الشبكة. لا تعرض نجاحًا قبل وصول نجاح الخادم.</li>
      <li>تحقق من الاستجابة قبل تحديث الواجهة، وطبّق schema مطابقًا لما وثقه الخادم. لا تعتمد على أن كل استجابة خطأ تحتوي JSON أو لها envelope موحد ما لم يضمن العقد ذلك.</li>
      <li>بعد تغير الجلسة أو إبطالها، تصرف وفق سياسة المصادقة؛ لا تكرر طلب كتابة غير آمن بعد <code>401</code> إلا إذا كان مسار التجديد والعقد يضمنان إعادة المحاولة الآمنة.</li>
      <li>اختبر الطلب في بيئة محلية أو اختبارية ضد الخادم الحقيقي لميزة الطالب، وتأكد من عنوان الطلب في Network ومن أن البيانات العائدة لم تأت من Mock أو Service Worker.</li>
    </ol>
    <p class="leading-8 text-[var(--text-muted)]">المقتطف التالي مخطط ربط يوضح أين يطبّق العقد. أسماء المتغيرات دلالية وليست أسماء حقول في API؛ استبدلها بما هو موجود في مشروعك، ولا تنسخها كمسار أو envelope جاهز.</p>
    ${copyableCode(requestPattern, 'نسخ نمط طلب الواجهة', 'TypeScript · نمط توضيحي يعتمد على عقد مشروعك')}
  </div>

  <section class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-4 sm:p-5" aria-labelledby="fetch-status-local-lab">
    <h4 id="fetch-status-local-lab" class="text-lg font-black">مختبر HTTP: وصل الرد، بس هل الطلب نجح؟</h4>
    <p class="mt-2 leading-7">نفترض ثلاث استجابات تدريبية لطلبات قراءة فقط: سجل موجود، سجل غير موجود، وصفحة خطأ من وسيط. بدنا نميّز بين اكتمال <code dir="ltr">fetch</code>، حالة <code dir="ltr">response.ok</code> وإمكانية تحليل الجسم كـJSON. هذا خادم مصغّر يرسل ردودًا ثابتة، مش Backend مشروعك.</p>
    <p class="mt-2 leading-7"><strong>توقّع قبل التشغيل:</strong> هل <code dir="ltr">fetch</code> يرفض الوعد عند <code dir="ltr">404</code> أو <code dir="ltr">502</code>؟ وهل إذا نجح <code dir="ltr">response.json()</code> معناها أن العملية نجحت؟</p>
    <p class="mt-2 leading-7">انسخ المقطع كاملًا لملف جديد <bdi dir="ltr"><code>fetch_lab.mjs</code></bdi> وشغّله بـ<bdi dir="ltr"><code>node fetch_lab.mjs</code></bdi> (Node.js 22 أو أحدث). ينشئ خادم HTTP تجريبيًا بعنوان <bdi dir="ltr"><code>127.0.0.1</code></bdi> ومنفذ يختاره النظام، ثم يغلقه عند انتهاء التمرين. لا يرسل طلبًا للإنترنت، ولا يحتاج حزمًا أو أسرارًا أو قاعدة بيانات.</p>
    ${copyableCode(fetchStatusLab, 'نسخ مختبر استجابات fetch', 'JavaScript · fetch_lab.mjs · HTTP محلي فقط')}
    <ul class="mt-3 grid gap-2 sm:grid-cols-2 text-sm leading-7">
      <li class="rounded-lg border border-[var(--border-color)] p-3"><bdi dir="ltr"><code>200 | true | json</code></bdi><p>وصل رد نجاح ويمكن قراءة الجسم. في التطبيق الحقيقي افحص أيضًا مطابقته للعقد.</p></li>
      <li class="rounded-lg border border-[var(--border-color)] p-3"><bdi dir="ltr"><code>404 | false | json</code></bdi><p>وصل رد HTTP وجسم JSON صالح، لكنه رد خطأ، مش نجاح العملية.</p></li>
      <li class="rounded-lg border border-[var(--border-color)] p-3"><bdi dir="ltr"><code>502 | false | parse-error</code></bdi><p>وصل رد خطأ HTML. فشل التحليل لا يعني أن الرد ضاع؛ نعرف حالة HTTP فعلًا.</p></li>
      <li class="rounded-lg border border-[var(--border-color)] p-3"><bdi dir="ltr"><code>AbortError</code></bdi><p>ألغينا الطلب الرابع قبل إرساله، لذلك لا يصل طلب إضافي للخادم التجريبي. هاد إلغاء محلي، مش إثبات عطل شبكة.</p></li>
    </ul>
    <p class="mt-2 leading-7"><strong>سجّل دليلك:</strong> السطور أعلاه متوقعة؛ قارنها بمخرجات تشغيلك الفعلية. حلّل JSON هنا عمدًا حتى نرى الفرق، لكن في واجهة مشروعك افحص الحالة ونوع الجسم والعقد قبل تحليله، ولا تعرض HTML الخام أو تفاصيل داخلية للمستخدم. هذا الاختبار لعميل Node وخادم ردود ثابتة؛ لا يثبت CORS أو جلسات المتصفح أو التنفيذ الفعلي لميزة أو كتابة في قاعدة البيانات.</p>
    <a href="/learn/backend-architecture-api-contracts#api-no-content-example" class="inline-flex min-h-[44px] items-center rounded-md px-2 text-sm font-bold text-[var(--primary)] underline underline-offset-4">قارن بحالة النجاح 204 بدون جسم في موضوع العقود</a>
    <!-- reader-example-return:fetch-status-local-lab -->
  </section>

  <section class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 sm:p-5" aria-labelledby="integration-response-contract-proof">
    <h4 id="integration-response-contract-proof" class="text-lg font-black">مختبر HTTP: رجع 200، بس هل هو السجل اللي طلبناه؟</h4>
    <p class="mt-2 leading-7">بعد فحص response.ok، افحص عقد الرد نفسه. نفترض مسار قراءة تدريبي محدد لمعدّة BH-01: يجب أن يرجع 200 مع JSON فيه المعرّف نفسه كنص وكمية صحيحة آمنة غير سالبة بعد التحليل، ولا يسمح العقد بإعادة التوجيه لهذا الطلب. قد يرجع الخادم 200 من صفحة تسجيل الدخول بعد تحويل، أو JSON صحيح لترميز سجل آخر، أو كمية "2" كنص بدل رقم. لا تعرض نتيجة ناجحة لمجرد نجاح النقل.</p>
    <p class="mt-2 leading-7">انسخ <bdi dir="ltr"><code>response_contract_lab.mjs</code></bdi> في مجلد تدريب مستقل واستخدم <code dir="ltr">node response_contract_lab.mjs</code> (Node.js 24). ينشئ خادم HTTP مصطنعًا على 127.0.0.1 فقط ويغلقه بعد التمرين. المقارنة الأولى تستعمل سلوك fetch الافتراضي بلا أسرار أو اعتماد؛ بعدها نطبّق <code dir="ltr">redirect: "error"</code> لأن عقد هذه القراءة لا يجيز التحويل. هذا قرار خاص بالمسار، وليس منعًا عامًا لكل redirect مشروع.</p>
    ${copyableCode(responseContractLab, 'نسخ مختبر عقد رد القراءة', 'JavaScript · response_contract_lab.mjs · HTTP محلي فقط')}
    <details class="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
      <summary class="min-h-[44px] cursor-pointer py-2 font-bold focus-visible:outline-2 focus-visible:outline-offset-2">اكشف نتائج الردود والتحويل الفعلي</summary>
      <ol class="mt-2 list-decimal ps-5 space-y-2 text-sm leading-7">
        <li><strong>التوجيه:</strong> fetch الافتراضي يتبع 302 إلى صفحة HTML أو إلى JSON شكله مطابق، وفي الحالتين يرى 200. نثبت عنوان الرد الأخير وredirected وسجل مساري GET. العميل الصارم لا يتبع التحويل وفق العقد؛ سجل الخادم يثبت وصول المسار الأول فقط. فشل fetch في التطبيق وحده لا يثبت السبب (تحويل أو مهلة أو شبكة).</li>
        <li><strong>الكمية الصالحة:</strong> BH-01 بكمية 0 أو 2 هي ready، لا تخلط الصفر بالفشل. الرد الذي يحتوي حقلًا إضافيًا يمر حسب عقدنا ويخرج الحقلان المطلوبان فقط للعرض.</li>
        <li><strong>رد قابل للقراءة لكنه غير مطابق:</strong> BH-02 ليس المورد المطلوب حتى إذا صحّت الكمية، والنص "2" أو السالب أو الحقل الغائب أو القائمة تُرفض بلا item. JSON معلن text/plain أو HTML مباشر يُرفض بسبب النوع، والجسم غير القابل للقراءة يفشل بدل إعلان قائمة فارغة.</li>
        <li><strong>حدود الأعداد وهوية المعرّف:</strong> الكمية 2.5 والكمية العددية الكبيرة 9007199254740993 ترفضان بسبب الشكل. وفي ثلاث قراءات منفصلة نطلب معرّفًا نصيًا محددًا هو 9007199254740993: الرد العددي يرفض بسبب النوع، والنص 9007199254740992 يرفض بسبب اختلاف الهوية، والنص 9007199254740993 يرجع ready بكمية 2. لا تحوّل المعرّف إلى Number للمقارنة. وجود الرقم في نص JSON لا يعني أن قيمته ستبقى دقيقة بعد التحليل.</li>
        <li><strong>204 و404:</strong> لهذا العقد الذي يتوقع 200 بجسم سجل، لا يعتبر 204 بيانات ولا 404 success. في مشروع آخر قد يكون 204 نجاحًا موثّقًا لعملية مختلفة، أو 304 له مسار إعادة تحقق مستقل.</li>
      </ol>
    </details>
    <p class="mt-3 leading-7">فحص العدد في هذا المثال لقيم JavaScript بعد التحليل، وليس إثباتًا أن كل صيغة رقمية في JSON الخام تحافظ على الدقة، أو أن الكمية تحقق قواعد المخزون الفعلية. افحص ذلك عند مصدر الرد حسب عقدك. في مشروعك اربط الحالة المرئية برد مطابق للمورد والحقول المطلوبة، واحتفظ ببيانات قديمة فقط وفق سياسة واضحة مع وسمها كغير محدّثة. عند فشل النقل أو العقد لا تصف الكمية بأنها صفر أو أن المورد غير موجود بلا دليل، ولا تعرض HTML أو تفاصيل الشبكة الخام. هذا خادم ثابت لطلبات قراءة Node محلية، ليس اختبارًا لواجهة React أو CORS أو الجلسة أو إعادة التوجيه عبر وسيط حقيقي أو الحفظ أو حماية وصول البيانات. استعمل مصفوفة عقد مشروعك وسجّل الفحص الفعلي، أو «لم يُنفّذ» عند غيابه. <a href="https://fetch.spec.whatwg.org/#http-fetch" class="underline">Fetch Standard: معالجة التوجيه</a> · <a href="/learn/backend-architecture-api-contracts#api-http-media-proof" class="inline-flex min-h-[44px] items-center underline">راجع عقد نوع محتوى الطلب في الدرس 40</a> · <a href="/learn/backend-architecture-api-contracts#api-json-id-precision-proof" class="inline-flex min-h-[44px] items-center underline">راجع لماذا يفقد JavaScript دقة بعض المعرّفات</a>.</p>
    ${integrationDecisionReturn('integration-response-contract-proof')}
    <!-- reader-example-return:integration-response-contract-proof -->
  </section>

  <section class="my-6 min-w-0 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 sm:p-5" aria-labelledby="integration-response-body-proof">
    <h4 id="integration-response-body-proof" class="text-lg font-black">مختبر HTTP: وصل 200 لكن جسم الرد ما اكتمل</h4>
    <p class="mt-2 leading-7">وصول الترويسات وحالة 200 لا يعني أن كل بايتات الجسم وصلت. في fetch قد يرجع Response ثم يفشل انتظار <bdi dir="ltr"><code>response.text()</code></bdi>. وفي حالة مختلفة قد يصل الجسم كاملًا لكن JSON غير صالح. لا تعالج الاثنين على أنهما قائمة فارغة أو ادّعاء أن السجل غير موجود.</p>
    <p class="mt-2 leading-7">نفترض عقد قراءة BH-01 يعرف المعرّف والكمية. في خادم اصطناعي نرسل JSON يبدو كاملًا بكمية صفر لكن Content-Length يعلن خمسة بايتات إضافية؛ بعد أن يتلقى العميل الترويسات نقفل هذا الاتصال عمدًا. فشل قراءة الجسم هنا متوقع لأن الطول لم يكتمل. لا نستنتج هذا السبب من كل خطأ في مشروع حقيقي.</p>
    <p class="mt-2 leading-7">انسخ إلى <bdi dir="ltr"><code>response_body_lab.mjs</code></bdi> في مجلد تدريب مستقل وشغّله بـ<bdi dir="ltr"><code>node response_body_lab.mjs</code></bdi> باستخدام Node.js 24. خادم مؤقت على 127.0.0.1 فقط، لا مزوّد أو حسابات أو بيانات حقيقية. ضع توقعًا لكل مرحلة قبل التشغيل. وفي ثلاث قراءات مستقلة لـ /invalid، توقّع هل فشل json يسمح بقراءة النص من نفس Response، أم نحتاج حفظ البايتات أولًا أو نسخة قبل استهلاك الجسم؟</p>
    ${copyableCode(responseBodyLab, 'نسخ مختبر اكتمال جسم الرد', 'JavaScript · response_body_lab.mjs · HTTP محلي فقط')}
    <details class="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
      <summary class="min-h-[44px] cursor-pointer py-2 font-bold focus-visible:outline-2 focus-visible:outline-offset-2">اكشف مراحل القراءة وحالة الترميز</summary>
      <ul class="mt-2 space-y-2 text-sm leading-7">
        <li><bdi dir="ltr">/complete → READY · 200 · BH-01 · 0</bdi>: اكتملت القراءة والتحقق، والصفر كمية صحيحة وفق عقد المثال.</li>
        <li><bdi dir="ltr">/invalid → INVALID_JSON · 200</bdi>: الجسم وصل كاملًا لكن التحليل فشل.</li>
        <li><bdi dir="ltr">/incomplete → BODY_FAILED · 200</bdi>: fetch نجح في استلام الترويسات، لكن قراءة الجسم فشلت. لا توجد نتيجة كمية مؤكدة رغم 200.</li>
        <li><bdi dir="ltr">/no-headers → FETCH_FAILED · status: null</bdi>: لم يصل Response أصلًا في التجربة. لا نخترع رمز حالة بدل المعلومة الغائبة.</li>
        <li><bdi dir="ltr">/invalid-utf8 → ENCODING_FAILED · 200</bdi>: الجسم مكتمل لكن بايت UTF-8 تالف داخل ملاحظة. القراءة المتسامحة text() تستبدله بـ U+FFFD ويصبح JSON قابلًا للتحليل، مثل الرد الثاني الذي يرسل U+FFFD حرفًا مقصودًا بترميز صحيح. نفحص البايتات بترميز UTF-8 صارم قبل JSON.parse؛ الرد التالف يُرفض، أما <bdi dir="ltr">/literal-replacement → READY · 200</bdi> فيحافظ على الملاحظة الفعلية A ثم U+FFFD ثم B. لا نحكم على تلف الترميز بمجرد رؤية هذا المحرف.</li>
        <li><strong>جسم يُستهلك مرة واحدة:</strong> في قراءة /invalid المكتملة نحاول json() عمدًا. يفشل التحليل بـ SyntaxError لكن <bdi dir="ltr"><code>bodyUsed</code></bdi> صار true. محاولة text() على نفس الرد ترفض بـ TypeError، وclone() بعد الاستهلاك يرفض أيضًا. لا تخلط بين استعمال الجسم ونجاح التحليل.</li>
        <li><strong>نسخة قبل الاستهلاك أو قراءة واحدة:</strong> في طلب جديد ننشئ clone قبل القراءة؛ json() للأصل يفشل، لكن text() للنسخة يرجع النص غير الصالح «{» من نفس الطلب، بلا GET إضافي. في قراءة مستقلة ثالثة نحتفظ بالبايتات ونفك ترميزها بصرامة؛ يفشل JSON.parse مع بقاء النص المحلي، دون قراءة الجسم مرة ثانية. سجل الخادم يثبت إجمالي 11 GET. clone ليس إصلاحًا للـJSON، وقد يستهلك ذاكرة إضافية؛ المثال صغير عمدًا. لا تطبع أجسام ردود تحتوي بيانات خاصة، وحدد حد الحجم قبل تخزينها.</li>
        <li><strong>حد القراءة بعد فك الضغط، مش رقم Content-Length:</strong> في أربع قراءات جديدة اخترنا سقفًا تدريبيًا صغيرًا (64 بايت). جسم بحجم 64 يُقبل، و65 بايت عبر رد بلا Content-Length يُرفض: نحتفظ بأول 40 بايت قبل السماح للخادم التدريبي بإكمال الـ25 التالية. كل جزء وحده أصغر من السقف، لكن المجموع يتجاوزه. نص عربي عدد محارفه أقل من 64 لكن بايتاته أكثر يُرفض، وكذلك رد gzip طول جسمه المرمّز أقل من السقف لكن بايتات الرد بعد فك الضغط في fetch تتجاوزه. نفحص مجموع <code dir="ltr">value.byteLength</code> قبل إضافة كل جزء إلى قائمة البايتات؛ عند التجاوز نلغي القارئ ولا نحلّل البادئة كأنها نتيجة. إجمالي 15 GET ولا إعادة تلقائية. لا نفترض أن كل كتابة من الخادم تقابل جزءًا واحدًا عند العميل، ولا أن الإلغاء يمنع وصول كل بقية بايتات الشبكة. السقف يحد ما نجمعه نحن في هذا المثال، لا ذاكرة Fetch أو فك الضغط أو الشبكة كلها. اختر حدًّا فعليًا وفق عقدك واختبره مستقلًا.</li>
        <li><strong>إلغاء العميل بعد وصول 200:</strong> قراءتان مستقلتان أخيرتان تبدأان بترويسات 200 وبادئة JSON تبدو كاملة. الخادم التدريبي يحجب بايتًا أخيرًا حتى الإذن بإكمال الجسم. في /caller-complete يبدأ text()، وبعد تحرير البايت الأخير يحصل العميل على BH-01 بكمية 0 وينشرها في قائمة النتائج الاصطناعية. في /caller-abort يبدأ text() ثم يستدعي العميل AbortController.abort() قبل تحرير البايت؛ الوعد الخاص بالجسم يرفض بـ AbortError، لكن 200 بقي كرمز ترويسات مرصود. النتيجة <bdi dir="ltr">BODY_CANCELLED · 200</bdi> بلا كمية وبلا نشر نتيجة جديدة. لا نستنتج أن البادئة وصلت كاملة للبرنامج من مجرد كتابة الخادم لها؛ text() لم يرجع نصًا. سجل الخادم يثبت GET واحدًا لكل حالة، وإجمالي 17 GET بلا إعادة تلقائية. إغلاق مورد الخادم في نهاية العينة تنظيف صريح لا دليل إيقاف عمل مستقل على الخادم.</li>
      </ul>
      <p class="mt-2 leading-7">نفصل اكتمال الجسم وفك الترميز وتحليل JSON للتعلّم. إذا اشترط عقدك UTF-8 سليمًا فاختبر البايتات قبل أن يستبدلها قارئ متسامح. قراءة arrayBuffer هنا لحزم محلية صغيرة ومعروفة الحجم؛ في التطبيق حدّد حدود القراءة الفعلية ولا تقرأ جسمًا غير محدود. نجاح JSON وحده لا يثبت سلامة الترميز. لا تحوّل الأخطاء إلى كمية صفر. لو بدك تعرض بياناتًا قديمة، حافظ على وسمها كمعلومات غير محدّثة وفق عقدك. إلغاء انتظار القراءة لا يثبت تلف بيانات الخادم، وفي الكتابة انقطاع التأكيد لا يثبت أن الحفظ فشل.</p>
    </details>
    <p class="mt-3 leading-7"><strong>دليلك في مشروعك:</strong> راجع <bdi dir="ltr"><code>docs/API_CONTRACTS.md</code></bdi> وسجّل المراحل: هل وصل status؟ هل اكتمل الجسم؟ هل طابق الترميز؟ هل تم التحليل؟ وهل طابق المعرّف والعقد؟ اختبر الواجهة والخدمة المعزولة بشكل مستقل. هذه قراءات GET محلية فقط؛ لا API فعلي أو CORS أو مصادقة أو تخزين.</p>
    <a href="#integration-response-contract-proof" class="inline-flex min-h-[44px] items-center rounded-md px-2 font-bold underline focus-visible:outline-2 focus-visible:outline-offset-2">راجع تحقق عقد السجل بعد القراءة</a>
    <div class="mt-3 rounded-lg border border-[var(--border-color)] p-3 text-sm leading-7" aria-label="وين صار الإلغاء؟" role="group">
      <strong>وين صار الإلغاء؟ اختَر التجربة المناسبة</strong>
      <ul class="mt-2 list-disc space-y-1 ps-5">
        <li><a href="#api-rate-retry-proof" class="inline-flex min-h-[44px] items-center underline">قبل محاولة GET التالية</a>: افحص عدد الطلبات التي وصلت فعلًا، لا تفترض توقف طلب بدأ.</li>
        <li>بعد 200 وأثناء قراءة الجسم (المثال الحالي): أبقِ حالة الترويسات، ولا تعرض نتيجة جديدة قبل اكتمال القراءة والتحقق.</li>
        <li><a href="#api-abort-write-proof" class="inline-flex min-h-[44px] items-center underline">بعد وصول POST للخادم</a>: النتيجة غير مؤكدة حتى قراءة مستقلة حسب عقدك؛ لا تعِد الحفظ تلقائيًا.</li>
      </ul>
      <a href="https://fetch.spec.whatwg.org/#abort-fetch" class="underline">مرجع Fetch: إلغاء الطلب والجسم المقروء</a>
    </div>
    ${integrationDecisionReturn('integration-response-body-proof')}
    <!-- reader-example-return:integration-response-body-proof -->
  </section>

  <div class="callout tip my-6">
    <div class="callout-header"><span class="callout-icon">🔎</span><span>مثال BorrowHub اختياري</span></div>
    <p class="leading-7">في عقد دراسة BorrowHub السابق، تظهر عملية طلب الإعارة في <code dir="ltr">POST /api/v1/loans</code> وتظهر إضافة صنف في <code dir="ltr">POST /api/v1/equipment</code>. لا تستخدم هذين المسارين لمشروعك المختلف. الأدوار وقواعد التوفر تخص مثال BorrowHub، ويجب أن تطابق قواعد مشروعك PRD وSRS وعقوده.</p>
  </div>

  <section aria-labelledby="api-field-vs-conflict-title" class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-4 sm:p-5">
    <h3 id="api-field-vs-conflict-title" class="text-lg font-black">وين تحط رسالة الخطأ: عند الحقل ولا فوق الطلب؟</h3>
    <p class="mt-2 leading-7">حالتان تعليميتان من نموذج طلب إعارة BorrowHub، مش قواعد لمنتجك. في هذا العقد الافتراضي الخادم أكّد أنه ما سجّل طلبًا في الحالتين. الطالب ما لازم يخسر الملاحظة اللي كتبها.</p>
    <div class="mt-3 grid gap-3 sm:grid-cols-2">
      <article aria-labelledby="api-field-error-title" class="min-w-0 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
        <h4 id="api-field-error-title" class="font-bold"><bdi dir="ltr">422</bdi> · في حقل لازم يتصحّح</h4>
        <p class="mt-1 text-sm leading-7">تاريخ الإرجاع قبل تاريخ الاستلام. العقد حدّد إن الحقل المقصود هو تاريخ الإرجاع.</p>
        <p class="mt-2 rounded-lg bg-[var(--bg-card-subtle)] p-2 text-sm leading-7"><strong>رسالة قرب الحقل:</strong> «اختَر تاريخ إرجاع بعد تاريخ الاستلام.»</p>
      </article>
      <article aria-labelledby="api-state-conflict-title" class="min-w-0 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
        <h4 id="api-state-conflict-title" class="font-bold"><bdi dir="ltr">409</bdi> · الحالة تغيّرت بعد فتح النموذج</h4>
        <p class="mt-1 text-sm leading-7">التواريخ صالحة، بس القطعة ما عادت متاحة في الموعد. إعادة نفس الطلب ما بتحل التعارض.</p>
        <p class="mt-2 rounded-lg bg-[var(--bg-card-subtle)] p-2 text-sm leading-7"><strong>رسالة على مستوى الطلب:</strong> «القطعة لم تعد متاحة. حدّث التوفر واختر موعدًا آخر.»</p>
      </article>
    </div>
    <details class="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
      <summary class="min-h-[44px] cursor-pointer py-2 font-bold">كيف تفحص الرسالة بالكيبورد وما تخسّر الطالب مدخلاته؟</summary>
      <p class="mt-2 leading-7"><strong>في خطأ الحقل:</strong> اكتب شرحًا نصيًا بجانبه واربطه باستخدام <code dir="ltr">aria-describedby</code> وعلّم الحقل نفسه بـ<code dir="ltr">aria-invalid</code>. بعد الإرسال، خلي الوصول للحقل واضحًا وجربه بالكيبورد. اللون الأحمر لحاله ما بيحكي شو الغلط.</p>
      <p class="mt-2 leading-7"><strong>في التعارض:</strong> خلّي الطالب يوصل لرسالة الطلب وخيار تحديث التوفر. لا تمسح حقلاً صالحاً ولا تعيد الإرسال من دون اختياره. افحص بقاء المدخلات بالحالتين.</p>
      <p class="mt-2 leading-7">إذا ما وصل رد أصلاً، ما عندك تأكيد رفض: <a href="#uncertain-write-title" class="font-bold underline">شوف حالة انقطاع الاتصال بعد الإرسال</a>.</p>
    </details>
    <p class="mt-3 text-sm leading-7"><a href="https://www.rfc-editor.org/rfc/rfc9110.html#name-409-conflict" target="_blank" rel="noopener noreferrer" class="font-bold underline">معنى تعارض 409</a> · <a href="https://www.rfc-editor.org/rfc/rfc9110.html#name-422-unprocessable-content" target="_blank" rel="noopener noreferrer" class="font-bold underline">معنى 422</a> · <a href="https://www.w3.org/WAI/WCAG22/Understanding/error-identification.html" target="_blank" rel="noopener noreferrer" class="font-bold underline">تحديد الخطأ في W3C</a>.</p>
  </section>

  <section aria-labelledby="integration-field-update-check" class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-4 sm:p-5">
    <h3 id="integration-field-update-check" class="text-lg font-black">فحص التكامل: هل بقي الحقل الذي لم تعدّله؟</h3>
    <p class="mt-2 leading-7">إذا فتح الطالب نفس الواجب بتبويبين وعدّل كل تبويب حقلًا مختلفًا، اقرأ عقد التعديل قبل الاختبار. إرسال النموذج القديم كله قد يرجّع الحقل الأول لقيمته القديمة إذا كانت الخدمة تقبل الاستبدال بدون فحص الإصدار. عقد الإصدار الكامل قد يرفض المحاولة بدل الدمج؛ إذا كان الرفض متوقعًا، سجّل أن المحاولة الثانية لم تُحفظ، وأن فحص شرط التعارض نجح فقط إذا تأكّد الرفض الصحيح وبقي التعديل الأول محفوظًا.</p>
    <ol class="mt-3 list-decimal space-y-2 ps-6 leading-7">
      <li>في بيئة اختبار مأذون بها، سجّل معرّف سجل اصطناعي ونسخة البداية والحقول الأصلية. احفظ تعديل التبويب الأول، واقرأ الحقلين من نفس السجل.</li>
      <li>أرسل التعديل الثاني وفق العقد. سجّل الحقول المرسلة فعلًا ونسخة السجل إن طلبها العقد. اقرأ الحقلين مجدّدًا؛ وافصل ما حفظته الخدمة عمّا ظهر على الشاشة وما بقي مسودة.</li>
      <li>لا تعتبر نجاح الموعد وحده دليل بقاء العنوان. إذا العقد رفض الإصدار القديم، وثّق الرفض والقيم المقروءة ثم المراجعة، بدون إعادة إرسال تلقائية. فحص تداخل الكتابات أو تعديل الحقل نفسه مستقلّ.</li>
    </ol>
    <p class="mt-2 text-sm leading-7">وثّق لكل حقل المتوقع والمشاهد في <code dir="ltr">docs/FRONTEND_API_INTEGRATION.md</code>، على نفس الإصدار ونفس السجل. هذا تصميم فحص، النتيجة «لم يُنفّذ» إلى أن تشغّله. محاكاة المحاضرة تقارن نموذجين في الذاكرة فقط، وليست اختبار API مشروعك.</p>
    <div class="mt-2 flex flex-wrap gap-2">
      <a href="/learn/backend-architecture-api-contracts#api-field-update-contract" class="inline-flex min-h-[44px] items-center rounded-md px-2 text-sm font-bold text-[var(--primary)] underline underline-offset-4">ارجع لتعريف عقد تحديث الحقول في موضوع 40</a>
      <a href="/learn/production/14#integration-field-patch-sequence" class="inline-flex min-h-[44px] items-center rounded-md px-2 text-sm font-bold text-[var(--primary)] underline underline-offset-4">افتح تجربة الحقلين في محاضرة 14 (على الموقع عند الاتصال)</a>
    </div>
    <!-- reader-example-return:integration-field-update-check -->
  </section>

  <section class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-4 sm:p-5" aria-labelledby="integration-conditional-write-proof">
    <h4 id="integration-conditional-write-proof" class="text-lg font-black">مختبر HTTP: نسختي قديمة، كيف أحمي تعديل زميلي؟</h4>
    <p class="mt-2 leading-7">في مثال تدريبي، التبويبان A وB يقرآن نفس سجل مهمة وهمي: العنوان القديم والموعد Monday. الخادم يرسل مع رد القراءة علامة النسخة <bdi dir="ltr"><code>ETag: "r1"</code></bdi>. عقد هذه العينة يطلب الشرط <bdi dir="ltr"><code>If-Match</code></bdi> مع كل PATCH، ويقبل علامة النسخة القوية المطابقة فقط. نسخ الحقول التي تغيّرت مفيد، لكنه لا يحل وحده سياسة التعارض.</p>
    <p class="mt-2 leading-7">قبل التشغيل توقّع: A عدّل العنوان، ثم B أرسل الموعد بناءً على النسخة r1. هل يحق للواجهة إرسال B مرة ثانية تلقائيًا بعد الرفض؟ ماذا لو حاولت إرسال التعديل دون شرط النسخة؟</p>
    <p class="mt-2 leading-7">انسخ المقطع إلى <bdi dir="ltr"><code>conditional_write_lab.mjs</code></bdi> وشغّله بـ <bdi dir="ltr"><code>node conditional_write_lab.mjs</code></bdi> على Node.js 22+. ينشئ خادمًا تدريبيًا على <bdi dir="ltr">127.0.0.1</bdi> بمنفذ يختاره النظام، يتحقق من سبعة طلبات قراءة وست محاولات تعديل متسلسلة ثم يغلقه. سجل واحد في الذاكرة، لا خادم إنتاج أو اتصال خارجي أو قاعدة بيانات. الكود يختبر علامة واحدة محددة وليس محللًا عامًا لجميع صيغ If-Match.</p>
    ${copyableCode(conditionalWriteLab, 'نسخ مختبر شرط نسخة السجل', 'JavaScript · conditional_write_lab.mjs · HTTP محلي')}
    <details class="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
      <summary class="min-h-[44px] cursor-pointer py-2 font-bold focus-visible:outline-2 focus-visible:outline-offset-2">اكشف النتيجة قبل المراجعة وبعدها</summary>
      <ol class="mt-3 grid gap-2 text-sm leading-7">
        <li class="rounded-lg border border-[var(--border-color)] p-3"><strong>A:</strong> يحفظ العنوان بالنسخة r1، ويستلم 200 والنسخة r2 مع العنوان الجديد والموعد Monday.</li>
        <li class="rounded-lg border border-[var(--border-color)] p-3"><strong>B بالنسخة القديمة:</strong> يرجع 412. القراءة التالية تؤكد بقاء r2 والعنوان المعدّل والموعد الأصلي. مسودة B ما زالت Tuesday؛ لا تُعرض كمحفوظة.</li>
        <li class="rounded-lg border border-[var(--border-color)] p-3"><strong>بدون If-Match:</strong> يرجع 428 حسب عقد المثال. ما صار تغيير ولا تُعاد المحاولة بإزالة الشرط؛ قراءة جديدة تؤكد نفس r2.</li>
        <li class="rounded-lg border border-[var(--border-color)] p-3"><strong>النسخة تتغير أثناء المراجعة:</strong> B قرأ r2 وراجعها، لكن تبويب C مستقل يقرأ r2 ثم يحفظ عنوانًا أحدث ويحصل على r3. عندما يؤكد B تطبيق مسودته على r2، يرد الخادم 412 مجددًا. نقرأ r3 ونثبت العنوان الأحدث والموعد Monday، ومسودة Tuesday تبقى محلية؛ موافقة B على r2 ليست موافقة على r3.</li>
        <li class="rounded-lg border border-[var(--border-color)] p-3"><strong>بعد مراجعة جديدة مقصودة:</strong> B يراجع r3 ثم يؤكد تطبيق مسودته مرة أخرى على هذه النسخة. النتيجة 200 والنسخة r4. قراءة مستقلة تطابق معرّف السجل والعنوان الأحدث والموعد Tuesday؛ محاولات PATCH الست نتج عنها ثلاثة تعديلات فقط، دون إعادة إرسال تلقائية.</li>
      </ol>
      <p class="mt-3 leading-7">لو تغيّرت النسخة بعد المراجعة وقبل الحفظ الجديد، يجب فحص الشرط من جديد. اختَر في مشروعك سياسة التعارض من العقد، وحافظ على المسودة، ولا تستبدل نسخة أحدث دون موافقة مقصودة. العلامة وحدها ليست إذنًا ولا مفتاح منع تكرار.</p>
    </details>
    <p class="mt-3 leading-7">وثّق في <bdi dir="ltr"><code>docs/FRONTEND_API_INTEGRATION.md</code></bdi> علامة كل قراءة، الشرط المرسل، حالة HTTP، القيم الفعلية قبل/بعد وعدد التعديلات المقبولة. هذه استجابات HTTP فعلية بخادم تدريبي داخل عملية واحدة، لا تثبت ذرية معاملة أو تزامن عمليات متعددة أو تخزينًا دائمًا أو صلاحيات أو CORS في المتصفح. طبّق مقارنة النسخة والكتابة بشكل ذري في خادمك، واختبر ذلك منفصلًا؛ لا تستخدم خادم العينة في الإنتاج. <a href="#integration-field-update-check" class="inline-flex min-h-[44px] items-center font-bold underline">ارجع لفحص بقاء الحقل الأول</a>.</p>
    ${integrationDecisionReturn('integration-conditional-write-proof')}
    <!-- reader-example-return:integration-conditional-write-proof -->
  </section>

  <section class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 sm:p-5" aria-labelledby="api-read-revalidation-proof">
    <h4 id="api-read-revalidation-proof" class="text-lg font-black">مختبر HTTP: رد 304 بلا جسم، هل القائمة فاضية؟</h4>
    <p class="mt-2 leading-7">تخيّل قائمة عامة من معدات BorrowHub. قرأ العميل تمثيل القائمة وفيه Camera وعلامة <bdi dir="ltr"><code>ETag: "v1"</code></bdi>. يطلب نفس التمثيل لاحقًا مع <bdi dir="ltr"><code>If-None-Match: "v1"</code></bdi> للتحقق من النسخة المحتفظ بها. إذا لم تتغير، يرد الخادم 304 دون جسم؛ ليس 200 مع مصفوفة فارغة، ولا إثباتًا لحفظ أو تعديل. إذا تغيّرت، يمكن أن يعيد 200 مع تمثيل جديد وعلامته.</p>
    <p class="mt-2 leading-7"><strong>توقّع قبل التشغيل:</strong> شو نعرض لو الجسم السابق موجود؟ ولو ظلّت العلامة فقط وضاعت بيانات القائمة؟ وفي أي حالة تصبح القائمة فارغة فعلاً؟</p>
    <p class="mt-2 leading-7">انسخ المقطع إلى ملف تدريبي جديد <bdi dir="ltr"><code>read_revalidation_lab.mjs</code></bdi> وشغّله بـ <bdi dir="ltr"><code>node read_revalidation_lab.mjs</code></bdi> (Node.js 22+). ثمانية عشر طلب GET فعليًا لخادم تدريبي محلي على <bdi dir="ltr">127.0.0.1</bdi> ومنفذ يختاره النظام. نحتفظ بالتمثيل والعلامة يدويًا في الذاكرة، ونغيّر بيانات العينة داخل العملية بين الطلبات (ليس عبر HTTP). لا يوجد مخبأ متصفح فعلي. المساران catalog وaccessories يستخدمان العلامة v1 نفسها في البداية لكن يعيدان بيانات مختلفة. في أربع قراءات إضافية، مسار catalog نفسه مع استعلامين مختلفين يعيد قائمتين ثابتتين لكل عنوان طلب مستقل. وفي خمس قراءات مستقلة نستخدم نفس العنوان مع قيمتي Accept-Language ثابتتين en وar وعلامتين قويتين مختلفتين، ويعلن الخادم Vary. الكود يربط التمثيل بعنوان طلبه الكامل (المسار والاستعلام) داخل أصل تدريبي ثابت، وفي عينة اللغة يضيف قيمة الترويسة المحددة إلى المفتاح، ويقارن علامة واحدة قوية معروفة فقط، وليس تنفيذًا عامًا لمقارنة العلامات الضعيفة أو قوائم العلامات أو <bdi dir="ltr">*</bdi>.</p>
    ${copyableCode(readRevalidationLab, 'نسخ مختبر إعادة التحقق من القراءة', 'JavaScript · read_revalidation_lab.mjs · HTTP محلي')}
    <details class="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
      <summary class="min-h-[44px] cursor-pointer py-2 font-bold">اكشف الفرق بين التحقق والبيانات الفارغة</summary>
      <ol class="mt-2 grid gap-2 text-sm leading-7">
        <li class="rounded-lg border border-[var(--border-color)] p-3"><strong>قراءة أولى:</strong> 200 و v1 و Camera. احتفظ بالتمثيل مع علامته.</li>
        <li class="rounded-lg border border-[var(--border-color)] p-3"><strong>إعادة التحقق:</strong> 304 و v1، الجسم فارغ والخاصية <bdi dir="ltr"><code>response.ok</code></bdi> تساوي false لأن الرمز ليس 2xx. في هذا العميل اليدوي نطابق العلامة ونعيد استخدام Camera بدل محاولة تفسير الجسم كـ JSON أو إفراغ القائمة.</li>
        <li class="rounded-lg border border-[var(--border-color)] p-3"><strong>العلامة بلا بيانات:</strong> 304 لكن التمثيل المحلي مفقود. النتيجة غير متاحة، مش قائمة فارغة. في المثال نُجري قراءة جديدة صريحة بلا الشرط فنستعيد 200 و Camera؛ لا حلقة إعادة محاولة.</li>
        <li class="rounded-lg border border-[var(--border-color)] p-3"><strong>علامة مطابقة لمسار آخر:</strong> أرسلنا عمدًا علامة قائمة Camera إلى مسار الملحقات، فرجع 304 بنفس v1. لكن المسار مختلف، فلا نعرض Camera للملحقات. قراءة الملحقات بلا شرط تعيد 200 وCable بنفس v1؛ وإعادة التحقق بتمثيل الملحقات الصحيح تعيد 304 وتحافظ على Cable. العلامة ليست معرّفًا عالميًا للمورد.</li>
        <li class="rounded-lg border border-[var(--border-color)] p-3"><strong>تغيّر التمثيل:</strong> أرسل v1 بعد تغيير العينة، فيرجع 200 و v2 و Mic. استبدل النسخة المحلية بالقيمة الجديدة؛ v1 ليست ضمانًا للحداثة.</li>
        <li class="rounded-lg border border-[var(--border-color)] p-3"><strong>فارغة فعلًا:</strong> تغيرت العينة إلى []، وعاد 200 و v3 مع مصفوفة فارغة. هون فقط نعرض empty حسب عقد المثال. سجل الطلبات يثبت أول تسع قراءات بمساراتها وترويساتها دون طلب كتابة.</li>
        <li class="rounded-lg border border-[var(--border-color)] p-3"><strong>نفس المسار مع استعلام مختلف:</strong> <bdi dir="ltr"><code>?kind=camera</code></bdi> يرجع Camera وv1؛ أرسلنا علامته عمدًا إلى <bdi dir="ltr"><code>?kind=cable</code></bdi> فاستلمنا 304 بنفس v1. لكن عنوان الطلب الكامل مختلف: لا نستخدم Camera للنتيجة الثانية. قراءة صريحة بلا الشرط تعيد 200 وCable، ثم 304 للعنوان والعلامة المطابقين يحافظ على Cable. مجموع الجزء الأول 13 قراءة، بلا طلب كتابة.</li>
        <li class="rounded-lg border border-[var(--border-color)] p-3"><strong>نفس عنوان الطلب لكن اللغة تختلف:</strong> الخادم يعلن <bdi dir="ltr"><code>Vary: Accept-Language</code></bdi> في ردّي 200 و304. القراءة الإنجليزية تعيد Camera وعلامة locale-en، ثم القراءة العربية مع العلامة الإنجليزية تعيد 200 وكاميرا وعلامة locale-ar، لا 304. نخزّن النسختين بمفتاح يضم العنوان واللغة؛ أما خانة بعنوان الطلب وحده فتستبدل الإنجليزية بالعربية. لو أرسلنا العلامة العربية في قراءة إنجليزية نحتاج 200 جديدًا بالبايتات الإنجليزية بدل 304. مع المفتاح الصحيح ترد القراءتان الأخيرتان 304 بالعلامتين المطابقتين، ونستعيد التمثيل المقابل لكل لغة فقط. هذه خمس قراءات إضافية، والمجموع 18 بلا كتابة؛ لا نعيد استخدام علامة قوية واحدة لتمثيلين مختلفين في هذا المورد.</li>
      </ol>
      <p class="mt-2 leading-7">الترويسة <bdi dir="ltr"><code>Cache-Control: no-cache</code></bdi> لا تعني منع الاحتفاظ بالرد؛ تمنع إعادة استعماله دون تحقق ناجح لدى مخبأ HTTP. المتصفح قد يدير التحقق ويعيد تمثيلًا صالحًا من مخبئه دون أن يتلقى كود الواجهة 304 يدوياً. لا تفترض أن كل Fetch يرى 304.</p>
    </details>
    <p class="mt-2 leading-7">في <bdi dir="ltr"><code>docs/FRONTEND_API_INTEGRATION.md</code></bdi> وثّق حالة HTTP والعلامة المرسلة والراجعة، عدد بايتات الجسم، وجود تمثيل مطابق للطلب وماذا عرضت الواجهة عند تغيّر البيانات أو فقدها. في التطبيق الحقيقي، اربط التمثيل بعنوان الطلب الكامل ومعايير اختيار التمثيل مثل Vary وسياق الوصول؛ مثالنا يطابق المسار والاستعلام حرفيًا في أصل واحد، ويختبر Vary مع قيمتي لغة ثابتتين ومخبأ يدوي فقط؛ لا يفترض تكافؤ ترتيب معاملات الاستعلام أو يدعم تفاوض اللغة الكامل أو تحليل كل ترويسات Vary. لم نفحص مخبأ المتصفح أو الوسيط أو صلاحيات أو زمن الأداء أو قاعدة بيانات؛ لا تستخدم عينة عامة كهذه للبيانات الخاصة ولا تتجاوز فحص الصلاحية. المثال قابل للنسخ وليس تنزيلًا مستقلًا. <a href="#integration-conditional-write-proof" class="inline-flex min-h-[44px] items-center font-bold underline">قارن If-None-Match للقراءة مع If-Match للتعديل</a> · <a href="https://www.rfc-editor.org/rfc/rfc9110.html#section-13.1.2" class="underline">مرجع شرط If-None-Match</a> · <a href="https://www.rfc-editor.org/rfc/rfc9111.html#section-4.3" class="underline">مرجع التحقق من الرد المحتفظ به</a>.</p>
    ${integrationDecisionReturn('api-read-revalidation-proof')}
    <!-- reader-example-return:api-read-revalidation-proof -->
  </section>

  <section class="my-6 min-w-0 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 sm:p-5" aria-labelledby="api-accepted-job-proof">
    <h4 id="api-accepted-job-proof" class="text-lg font-black">مختبر HTTP: رد 202، هل ملف التقرير صار جاهزًا؟</h4>
    <p class="mt-2 leading-7">في مثال توليد تقرير تدريبي بالخلفية، استلم الخادم الطلب وقبله للمعالجة. <bdi dir="ltr"><code>202 Accepted</code></bdi> لا يثبت اكتمال المعالجة، رغم أن <bdi dir="ltr"><code>response.ok</code></bdi> تساوي true. اتفقنا في عقد هذه العينة على معرّف مهمة ومرجع قراءة حالتها، وأن قراءة الحالة قد تعيد 200 مع queued أو ready أو failed. نجاح قراءة الحالة لا يعني نجاح المهمة.</p>
    <div class="mt-3 grid gap-2 sm:grid-cols-3">
      <div class="min-w-0 rounded-xl border border-[var(--border-color)] p-3"><strong>قبول</strong><p class="mt-1 text-sm leading-7">202 + J1. نعرض انتظارًا، لا رابط تنزيل جاهز.</p></div>
      <div class="min-w-0 rounded-xl border border-[var(--border-color)] p-3"><strong>متابعة</strong><p class="mt-1 text-sm leading-7">GET لنفس المعرّف؛ 200 لازم يحمل حالة وهوية متطابقتين.</p></div>
      <div class="min-w-0 rounded-xl border border-[var(--border-color)] p-3"><strong>نتيجة</strong><p class="mt-1 text-sm leading-7">ready / failed من قراءة الحالة، أو غير مؤكدة إذا تعذّر التحقق؛ ملف التقرير يحتاج فحصًا مستقلًا.</p></div>
    </div>
    <p class="mt-3 leading-7"><strong>توقّع:</strong> إذا وصل 200 لكن status=failed، ماذا نعرض؟ ولو فشل طلب قراءة الحالة بـ503 أو رجع معرّف مهمة أخرى، هل نعتبر التقرير فشلًا مؤكدًا أو نبدأ توليدًا جديدًا؟</p>
    <p class="mt-2 leading-7">انسخ الكود إلى <bdi dir="ltr"><code>accepted_job_lab.mjs</code></bdi> وشغّله بـ <bdi dir="ltr"><code>node accepted_job_lab.mjs</code></bdi> (Node.js 22+). خادم HTTP تدريبي على 127.0.0.1 فقط، بمنفذ يختاره النظام، وثلاث مهام مصطنعة في الذاكرة. نغيّر حالة العامل يدويًا بين القراءات، لا من داخل GET. لا يوجد عامل حقيقي أو ملف تقرير أو إعادة محاولة تلقائية. توقّع أيضًا ماذا تعرض الواجهة إذا كانت الحالة مصفوفة بدل نص أو وصل محتوى غير متفق عليه في رد 200.</p>
    ${copyableCode(acceptedJobLab, 'نسخ مختبر قبول المهمة ومتابعة حالتها', 'JavaScript · accepted_job_lab.mjs · HTTP محلي')}
    <details class="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
      <summary class="min-h-[44px] cursor-pointer py-2 font-bold focus-visible:outline-2 focus-visible:outline-offset-2">اكشف الفرق بين قبول الطلب ونتيجة المهمة</summary>
      <ol class="mt-2 list-decimal ps-5 space-y-2 text-sm leading-7">
        <li>J1: 202 يعني ACCEPTED فقط، و200 مع queued يعني PENDING. بعد تغيير حالة العامل الاصطناعي، 200 مع ready يؤكد أن مصدر الحالة يعلن الجاهزية، وليس دليلًا على أن بايتات الملف قابلة للقراءة أو مطابقة.</li>
        <li>J2: 202 ثم قراءة 200 مع failed. فشل المهمة معلوم من قيمة الحالة المطابقة للمعرّف، رغم نجاح طلب القراءة نفسه.</li>
        <li>J3: قراءة الحالة 503، ثم 200 يحمل J2 بدل J3؛ في الحالتين النتيجة UNKNOWN. احتفظ بمعرّف J3 واذكر أن الحالة غير مؤكدة، لا تحول فشل القراءة لفشل توليد مؤكد.</li>
        <li>سبعة ردود 200 إضافية لنفس J3: JSON بهيئة <code dir="ltr">text/plain</code> خارج عقدنا، حالة من نوع مصفوفة <bdi dir="ltr"><code>["ready"]</code></bdi>، جسم null، JSON ناقص، حالة غائبة، finished غير متفق عليها، واسم toString الموروث. كلها UNKNOWN، ولا نعتبر مصفوفة ready نصًا صالحًا؛ JavaScript قد يحولها إلى مفتاح نصي عند البحث في كائن. نتحقق من نوع الحالة ومن كونها قيمة معروفة في العقد بعد فحص شكل الجسم والهوية. هذا فحص مبسط لنوع الوسائط الأساسي، لا محلل HTTP أو JSON Schema كاملًا.</li>
        <li>بعد إزالة أخطاء التدريب وقراءة J3 نفسه، يصل <bdi dir="ltr"><code>application/json; charset=utf-8</code></bdi> ويعلن المصدر ready. سجل الطلبات يؤكد ثلاثة POST مستقلة وثلاث عشرة GET فقط، بدون إعادة إرسال POST بسبب فشل قراءة الحالة. الجاهزية المعلنة ليست فحص ملف.</li>
      </ol>
    </details>
    <p class="mt-3 leading-7"><strong>طبّق على مشروعك:</strong> في <bdi dir="ltr"><code>docs/FRONTEND_API_INTEGRATION.md</code></bdi> سجّل المعرّف، رد القبول، حالة القراءة وقيمة الحالة المرصودة، والمهلة القصوى لانتظار أو متابعة مأذونة؛ عند تعذّر التحقق لا تُعِد توليدًا تلقائيًا، ولا تعد بنجاح التنزيل حتى تفحص الملف. عقد العينة يتحقق من مسار Location النسبي المتفق عليه ولا يتبعه كرابط عشوائي. لم نفحص طابورًا أو عاملًا أو تخزينًا دائمًا أو صلاحيات أو إلغاء أو زمنًا أو مزودًا فعليًا؛ الحالة الجاهزة مجرد قيمة في ذاكرة التدريب. <a href="#api-rate-retry-proof" class="inline-flex min-h-[44px] items-center font-bold underline">راجع حدود إعادة القراءة والمهلة</a>. مثال للنسخ لا ملف تنزيل مستقل. <a href="https://www.rfc-editor.org/rfc/rfc9110.html#section-15.3.3" class="underline">مرجع 202 Accepted</a>.</p>
    ${integrationDecisionReturn('api-accepted-job-proof')}
    <!-- reader-example-return:api-accepted-job-proof -->
  </section>

  <section class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 sm:p-5" aria-labelledby="api-rate-retry-proof">
    <h4 id="api-rate-retry-proof" class="text-lg font-black">مختبر HTTP: 429، متى تحاول القراءة مرة ثانية؟</h4>
    <p class="mt-2 leading-7">قد يرد خادم بـ <bdi dir="ltr"><code>429 Too Many Requests</code></bdi> بسبب كثرة الطلبات. يمكن أن يرسل <bdi dir="ltr"><code>Retry-After</code></bdi> ليشير إلى وقت الانتظار؛ الترويسة قد تكون عدد ثوانٍ صحيحًا غير سالب أو تاريخ HTTP. عدم وجودها لا يعني الانتظار صفرًا. في هذا العقد التدريبي نختار طلب GET عامًا للقراءة فقط، ثلاث محاولات إجمالًا، وميزانية انتظار افتراضية 5000ms (حالة الحد 2100ms). نُعيد القراءة فقط إذا وصل تأخير عددي صالح وتوفّرت محاولة ووقت، وإلا نعرض حالة غير جاهزة ولا نكرر تلقائيًا. حسب عقد المثال يلزم أن تبدأ المحاولة قبل الموعد النهائي، وأن يكتمل الرد عند الموعد أو قبله. بدء محاولة ضمن الميزانية وحده لا يعني أنها اكتملت ضمنها.</p>
    <p class="mt-2 leading-7"><strong>توقّع:</strong> لو قال الخادم انتظر ثانيتين ثم رد بنجاح، شو أوقات المحاولات؟ ولو طلب 8 ثوانٍ والميزانية 5؟ ولو كرر 429 مع تأخير صفر؟</p>
    <p class="mt-2 leading-7">انسخ المثال إلى <bdi dir="ltr"><code>rate_retry_lab.mjs</code></bdi> وشغّله بـ <bdi dir="ltr"><code>node rate_retry_lab.mjs</code></bdi> (Node.js 22+). خادم تدريبي على <bdi dir="ltr">127.0.0.1</bdi> بمنفذ مؤقت، يعطي استجابات HTTP فعلية محددة مسبقًا. ساعة الانتظار اصطناعية: نضيف 100ms افتراضية لكل قراءة ونقدّم الساعة عند قبول التأخير. لا ننتظر الثواني فعليًا ولا نقيس مهلة الخادم الحقيقية. مهلة Fetch في الكود تحدّ طلب المختبر نفسه وليست تطبيقًا لميزانية الساعة الافتراضية.</p>
    ${copyableCode(rateRetryLab, 'نسخ مختبر إعادة القراءة بعد 429', 'JavaScript · rate_retry_lab.mjs · HTTP محلي')}
    <details class="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
      <summary class="min-h-[44px] cursor-pointer py-2 font-bold">اكشف الطلبات المقبولة وتلك التي لم تُرسل</summary>
      <ul class="mt-2 grid gap-2 text-sm leading-7">
        <li class="rounded-lg border border-[var(--border-color)] p-3"><strong>تعافٍ:</strong> GET عند 0، ثم رد 429 بعد 100 افتراضية مع تأخير 2s. القراءة الثانية عند 2100، و200 عند 2200 مع القائمة المحددة. لم نعتبر الرد الأول قائمة فارغة.</li>
        <li class="rounded-lg border border-[var(--border-color)] p-3"><strong>لا وقت للمحاولة:</strong> تأخير 8s يتجاوز الميزانية. وحين تكون الميزانية 2100ms، انتظار 2s بعد الرد الأول يصل للحد نفسه بلا وقت متبقٍ لمحاولة جديدة. في الحالتين طلب واحد فقط.</li>
        <li class="rounded-lg border border-[var(--border-color)] p-3"><strong>وقت البدء لا يكفي:</strong> عند ميزانية 2200ms اكتملت القراءة الثانية عند الحد فقبلها العقد. عند 2150ms بدأت القراءة الثانية عند 2100، لكن رد 200 اكتمل عند 2200 بعد الحد؛ نرجع حالة budget، مش جاهزية ضمن الوقت. وحتى أول رد 200 يمكن أن يصل متأخرًا (100 مقابل ميزانية 50). إذا عاد 429 ثانيًا يطلب ثلاث ثوانٍ، نعيد حساب الباقي بعد الرد الثاني، فلا نرسل قراءة ثالثة ضمن 5000ms. الاختبار افتراضي وليس إلغاءً لطلب حقيقي عند الموعد.</li>
        <li class="rounded-lg border border-[var(--border-color)] p-3"><strong>لا تأخير مدعوم:</strong> الترويسة مفقودة، أو تاريخ HTTP (صيغة موجودة بالمعيار لكنها خارج دعم هذه العينة)، أو 0.5، أو عدد ضخم غير آمن حسابيًا. وفي حالة إرسال ترويستين بقيمتي 2 و3، قرأت Fetch النص <bdi dir="ltr">2, 3</bdi>؛ لا ننتقي الأصغر أو الأول تلقائيًا. نوقف إعادة القراءة التلقائية في هذه الحالات؛ لا نفسّرها كصفر أو نخفض المدة المفروضة من الخادم.</li>
        <li class="rounded-lg border border-[var(--border-color)] p-3"><strong>صفر متكرر:</strong> ثلاث استجابات 429؛ تبدأ القراءات عند 0 و100 و200 افتراضيًا، ثم تتوقف المحاولات عند 300. لا توجد محاولة رابعة ولو بقي وقت.</li>
        <li class="rounded-lg border border-[var(--border-color)] p-3"><strong>403:</strong> فشل مختلف عن حد الطلبات؛ لم نكرر القراءة حتى عندما وصل بعد 429. لا نفترض إذنًا جديدًا أو أن الانتظار يعالج الصلاحية.</li>
        <li class="rounded-lg border border-[var(--border-color)] p-3"><strong>تحويل المسار:</strong> عقد القراءة هنا لا يسمح باتباع 302 تلقائيًا، حتى لو جاء بعد 429. مع redirect: manual في Node، نسجل http_error ولا يصل أي GET إلى مسار الهدف التدريبي. في تجربة مقارنة منفصلة، استدعاء Fetch واحد بالإعداد الافتراضي يتبع 302 محليًا ويعيد 200 بنفس بيانات القائمة، لكن الخادم رصد طلبَي GET، واحد لكل مسار. لا تحسب كل استدعاء Fetch على أنه طلب HTTP واحد بالضرورة، ولا تقبل جسمًا مطابقًا من مسار مختلف دون عقد صريح. سلوك manual المعروض هنا من Node وليس من متصفح أو مسار خارجي.</li>
        <li class="rounded-lg border border-[var(--border-color)] p-3"><strong>إلغاء قبل إعادة القراءة:</strong> نضيف ثلاث تجارب مستقلة باستخدام AbortController وبوابة Promise متحكَّم فيها، دون نوم حقيقي. الإلغاء قبل أول GET يعني صفر طلبات. عند وصول 429 وتأخير 2s، نوقف أثناء انتظار بوابة التجربة أو نحررها ثم نلغي في نفس الدور قبل استئناف المهمة. في الحالتين يظل أثر الخادم GET عند 0 فقط، والساعة الافتراضية 100؛ لا تبدأ قراءة ثانية رغم توفر الوقت. قد ينتهي الانتظار بسبب تحريره أو إلغائه؛ افحص signal.aborted مرة أخرى بعد await وقبل بدء المحاولة.</li>
      </ul>
    </details>
    <p class="mt-2 leading-7">في <bdi dir="ltr"><code>docs/FRONTEND_API_INTEGRATION.md</code></bdi> وثّق قواعد الخدمة الفعلية، مدة التأخير، عدد المحاولات والمخرج النهائي، وافحص مهلة كل طلب والوقت المنقضي الفعلي بساعة رتيبة. استخدم سياسة انتظار محدودة متوافقة مع العقد، وتجنّب إعادة كتابة POST أو عمل مدفوع تلقائيًا. لا تلتف على حدود الخدمة أو تبدّل حسابات لتجاوزها. هذه استجابات محلية اصطناعية؛ لم نفحص مزود AI أو حصة/تكلفة فعلية أو تزامنًا بين طلبات أو انتظارًا حقيقيًا أو تواريخ HTTP أو تخزينًا. إلغاء إعادة القراءة هنا عند حدود افتراضية فقط، ليس إلغاء طلب شبكة بدأ بالفعل (إشارة المهلة المستخدمة في Fetch مستقلة)، ولا دليل على توقف تنفيذ الخادم. في تطبيقك اربط انتظار المحاولة بإشارة إلغاء فعلية وافحص تنظيف المستمعين والطلب الجاري حسب العقد. <a href="/learn/docker-container-workflow#docker-readiness-budget-proof" class="inline-flex min-h-[44px] items-center font-bold underline">راجع مهلة المحاولة والميزانية الكلية في درس Docker</a> · <a href="https://www.rfc-editor.org/rfc/rfc6585.html#section-4" class="underline">مرجع 429</a> · <a href="https://www.rfc-editor.org/rfc/rfc9110.html#section-10.2.3" class="underline">مرجع Retry-After</a>.</p>
    <p><a href="#integration-response-body-proof" class="inline-flex min-h-[44px] items-center underline">وين صار الإلغاء؟ قارن مع إلغاء العميل بعد وصول 200</a></p>
    ${integrationDecisionReturn('api-rate-retry-proof')}
    <!-- reader-example-return:api-rate-retry-proof -->
  </section>

  <section class="my-6 min-w-0 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 sm:p-5" aria-labelledby="integration-parallel-read-proof">
    <h4 id="integration-parallel-read-proof" class="text-lg font-black">مختبر قراءتين: فشل واحد، هل توقّف الطلب الثاني؟</h4>
    <p class="mt-2 leading-7">في لوحة تدريبية، قائمة المعدات والتنبيهات العامة مستقلتان وفق عقد العرض: نسمح بعرض نتيجة أي قراءة ناجحة حتى لو فشلت الثانية. بدأنا القراءتين معًا. <bdi dir="ltr"><code>Promise.all</code></bdi> يرفض عند أول رفض يصله؛ لا يلغي العمليات الأخرى التي بدأت. رفض المجموعة لا يعني أن الكل فشل أو انتهى.</p>
    <p class="mt-2 leading-7">انسخ الكود إلى <bdi dir="ltr"><code>parallel_read_lab.mjs</code></bdi> وشغّل <bdi dir="ltr"><code>node parallel_read_lab.mjs</code></bdi> (Node.js 22+ دون حزم إضافية). نبدأ وعود قراءتين اصطناعيتين مرة واحدة، ثم نراقب نفس الوعود بـ <bdi dir="ltr"><code>Promise.all</code></bdi> و<bdi dir="ltr"><code>Promise.allSettled</code></bdi>؛ المراقبة لا تبدأ طلبًا جديدًا. نتحكم في حسمها مباشرة دون مؤقتات أو شبكة. لا نفترض أن كل قراءة حقيقية تنتهي وحدها. عقد بيانات هذا المختبر فقط: كل لوحة تستقبل مصفوفة، وكل عنصر فيها نص غير فارغ بعد فحص المسافات (من دون تغيير النص نفسه). المصفوفة الفارغة الصحيحة تعني EMPTY. بيانات التطبيق الفعلية قد تكون كائنات، ويجب اعتماد عقدها الخاص.</p>
    ${copyableCode(parallelReadLab, 'نسخ مختبر القراءتين المستقلتين', 'JavaScript · parallel_read_lab.mjs · Node.js محلي')}
    <details class="mt-3 rounded-xl border border-[var(--border-color)] p-3">
      <summary class="min-h-[44px] cursor-pointer py-2 font-bold focus-visible:outline-2 focus-visible:outline-offset-2">اكشف شو بقي معلقًا ونتيجة كل لوحة</summary>
      <ol class="mt-2 list-decimal ps-5 space-y-2 text-sm leading-7">
        <li>فشل المعدات أولًا: رفضت المجموعة، والتنبيهات لا تزال معلقة. بعد حسم التنبيهات بنجاح بقائمة فارغة، حالة المعدات <bdi dir="ltr">ERROR</bdi> وحالة التنبيهات <bdi dir="ltr">EMPTY</bdi>. لا تنشئ قائمة فارغة بدل نتيجة فاشلة.</li>
        <li>نجحت المعدات بكاميرا ثم فشلت التنبيهات: المجموعة مرفوضة، لكن نتيجة المعدات <bdi dir="ltr">READY(Camera)</bdi> محفوظة في نتائج الفحص. حالة التنبيهات خطأ.</li>
        <li>القراءتان نجحتا والتنبيهات انتهت أولًا: نتائج <bdi dir="ltr">allSettled</bdi> مرتبة حسب مدخلاتها لا حسب وقت اكتمالها؛ اربط النتيجة بمصدرها الصحيح.</li>
        <li>الوعود حُسمت بالنجاح (<bdi dir="ltr"><code>ALL_FULFILLED</code></bdi>) لكن وصلت قيمة غير صالحة لإحدى اللوحتين: نص منفرد، كائن بدل المصفوفة، null، عنصر غير نصي، نص مسافات، أو مصفوفة فيها خانة غير موجودة. النتيجة <bdi dir="ltr"><code>INVALID_DATA</code></bdi> للوحة المعنية، وتبقى نتيجة اللوحة الأخرى صحيحة. المصفوفة الفارغة الصحيحة فقط هي EMPTY؛ لا تستبدل القيمة التالفة بمصفوفة فارغة.</li>
      </ol>
      <p class="mt-2 leading-7">ينتظر <bdi dir="ltr">allSettled</bdi> حسم كل الوعود، ويعطي لكل نتيجة حالة fulfilled أو rejected. لا يعني نجاح وعد القراءة أن عقد HTTP والبيانات صحيحان؛ الدالة التي تستخدمها في مشروعك تحتاج فحصًا قبل اعتبار الرد صالحًا. إذا كان العرض يشترط نجاح كل القراءات معًا، لا تعرض جزءًا كأنه نتيجة كاملة. للعرض التدريجي المستقل تتبع حالة كل قراءة عند حسمها؛ لا تنتظر المجموعة فقط. ضع مهلة واضحة للقراءة ولا تفترض أن رفض المجموعة ألغى الشبكة.</p>
    </details>
    <p class="mt-2 leading-7"><strong>تجربة مستقلة: عرض تدريجي قبل حسم المجموعة.</strong> في الدالة الثانية نبدأ وعدَين جديدين، ونربط معالج نجاح وفشل منفصلًا بكل لوحة. عندما نحرّر نتيجة المعدات الصالحة وحدها، نتحقق أن المعدات READY والتنبيهات PENDING وأن مراقبة المجموعة لم تنتهِ. لاحقًا تفشل التنبيهات وتبقى المعدات جاهزة. نقارن أيضًا فشل التنبيهات قبل حسم المعدات، وبيانات معدات غير صالحة قبل تنبيهات ناجحة. لا ننتظر المجموعة لتسجيل حالة اللوحة التي حُسمت؛ انتهاء المجموعة يعني اكتمال معالجة النتيجتين لا نجاحهما. هذه حالة بيانات في الذاكرة، ليست قياسًا لما عرضه متصفح أو وقت انتظار فعلي.</p>
    <p class="mt-2 leading-7"><strong>جرّب فشلًا مقصودًا:</strong> حوّل نتيجة الرفض إلى EMPTY، أو اعكس ترتيب ربط نتائج الوعود باللوحات، أو استبدل allSettled بـ all. قارن التأكيدات والنتائج الفعلية، مش عدد الطلبات فقط.</p>
    <p class="mt-2 leading-7"><strong>طبّق على مشروعك:</strong> حدّد في <bdi dir="ltr"><code>docs/FRONTEND_API_INTEGRATION.md</code></bdi> هل القراءتان مستقلتان؟ افصل pending وready وempty وerror وinvalid-data لكل مصدر وسجّل وقت حسمه في الاختبار. اختبر سياق الجلسة وأحدث طلب قبل تحديث العرض. المثال لا يجري HTTP أو واجهة متصفح أو كتابة أو إلغاء طلب أو rollback فعليًا، ولا يثبت صلاحية أي رد من مشروعك.</p>
    <a href="#integration-session-switch-proof" class="inline-flex min-h-[44px] items-center font-bold underline">راجع وصول قراءة من جلسة انتهت</a>
    ${integrationDecisionReturn('integration-parallel-read-proof')}
    <!-- reader-example-return:integration-parallel-read-proof -->
  </section>

  <div class="content-block mt-8" role="region" aria-labelledby="uncertain-write-title">
    <h3 id="uncertain-write-title" class="text-xl font-black mb-3">انقطع الاتصال بعد الإرسال: هل سجّل الخادم الطلب؟</h3>
    <p class="leading-8">في مثال افتراضي من BorrowHub، أرسل الطالب طلب إعارة عبر <code dir="ltr">POST /api/v1/loans</code> ولم يصل الرد قبل انتهاء المهلة. قد يكون الخادم سجّل الطلب وضاع الرد، أو قد لا يكون الطلب وصل إليه. انتهاء المهلة لا يثبت أن الحفظ فشل.</p>
    <ol class="list-decimal list-inside space-y-3 leading-8 pr-4 my-4">
      <li><strong>لا تعِد الإرسال فورًا.</strong> احتفظ بالمدخلات واعرض «لم نتأكد من تسجيل طلبك بعد». لا تظهر رسالة نجاح، ولا توحِ بأن المستخدم يحتاج إلى إنشاء طلب جديد.</li>
      <li><strong>تحقّق بقراءة فقط.</strong> بعد عودة الاتصال وتوفّر الصلاحية، افحص حالة الطلب من المسار الموثق باستخدام مرجع العملية إن كان متاحًا. إذا ثبت تسجيله، اعرض الطلب الموجود. غيابه من قائمة قديمة أو غير كاملة لا يثبت أن الحفظ فشل.</li>
      <li><strong>أعد الكتابة فقط وفق العقد.</strong> إذا أكد الخادم أن الطلب الأول لم يُطبّق، يمكنك إعادة الإرسال. أو استخدم مفتاح منع التكرار نفسه والحمولة نفسها إذا كان الخادم يوثّق دعمهما وما زال المفتاح صالحًا. لا تفترض أن إضافة ترويسة من جهة الواجهة وحدها ستمنع التكرار. إذا بقيت النتيجة مجهولة ولا يوجد ضمان، أبقِها غير مؤكدة بدل إرسال طلب ثانٍ.</li>
    </ol>
    <p class="leading-8">إعادة قراءة <code dir="ltr">GET</code> عند عطل عابر تختلف عن إعادة كتابة؛ اجعل محاولاتها محدودة واتّبع العقد. في الاختبار، حاكِ حفظ الطلب ثم فقدان الرد، وتحقق أن الواجهة لا ترسل كتابة أخرى وأن القراءة تعرض سجلًا واحدًا. <a href="https://www.rfc-editor.org/rfc/rfc9110.html#section-9.2.2" class="underline">مرجع HTTP حول إعادة المحاولة</a>.</p>
  </div>

  <section class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 sm:p-5" aria-labelledby="api-abort-write-proof">
    <h4 id="api-abort-write-proof" class="text-lg font-black">مختبر HTTP: ألغيت انتظار الحفظ، هل ألغيت الحفظ نفسه؟</h4>
    <p class="mt-2 leading-7">في مختبر القراءة السابق ألغينا طلبًا قبل إرساله. هالمرة وصل جسم طلب الكتابة للخادم فعلًا، لكنه لم يُنهِ العمل بعد. ضغط الطالب إلغاء الانتظار في الواجهة. هل <bdi dir="ltr">AbortError</bdi> يثبت أن سجلًا لم يُنشأ؟ لا: إلغاء انتظار العميل ليس أمرًا مضمونًا بالتراجع عن كتابة الخادم.</p>
    <p class="mt-2 leading-7">في المثال الاصطناعي نختار حالتين مستقلتين، <bdi dir="ltr">stopped</bdi> و<bdi dir="ltr">continued</bdi>. الخادم لا ينشئ شيئًا قبل إلغاء العميل، ثم يكمل قرارًا محددًا مسبقًا من المختبر: لا يسجّل الأولى ويسجّل الثانية. لا نعتمد على النوم أو سرعة الشبكة لتحديد الترتيب، بل نستخدم إشارات بين أجزاء التمرين. هذه الإشارات موجودة فقط لأننا نملك طرفي الخادم والعميل في نفس العملية التدريبية.</p>
    <p class="mt-2 leading-7">انسخ المقطع الجديد باسم <bdi dir="ltr">abort_write_lab.mjs</bdi> وشغّله بـ Node.js 22+ على جهاز تدريب محلي. الخادم على <bdi dir="ltr">127.0.0.1</bdi> ومنفذ يختاره النظام ويُغلق بعد الفحص؛ أربع طلبات فقط، بيانات اصطناعية وسجل في الذاكرة، لا اتصال خارجي ولا قاعدة بيانات.</p>
    ${copyableCode(abortWriteLab, 'نسخ مختبر إلغاء انتظار الكتابة', 'JavaScript · abort_write_lab.mjs · HTTP محلي فقط')}
    <details class="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
      <summary class="min-h-[44px] cursor-pointer py-2 font-bold">قارن نفس خطأ العميل بنتيجتين مختلفتين</summary>
      <ol class="mt-2 list-decimal list-inside space-y-2 text-sm leading-7">
        <li>الحالتان: جسم POST وصل، لا سجل بعد، ثم العميل يستقبل <bdi dir="ltr">AbortError</bdi>. عند هذه النقطة لا يعرف العميل قرار الخادم النهائي.</li>
        <li><bdi dir="ltr">stopped</bdi>: الخادم التدريبي لم يسجّل، والقراءة بعد إشارة انتهاء العمل تعطي 404 ولا توجد سجلات.</li>
        <li><bdi dir="ltr">continued</bdi>: الخادم سجّل بعد إلغاء الانتظار، والقراءة بعد انتهاء العمل تعطي 200 والسجل الصحيح. نفس خطأ العميل، أثر مختلف.</li>
        <li>العدّاد النهائي: طلبا POST مستقلان وطلبا GET، دون إعادة كتابة تلقائية. هذا ليس اختبار إلغاء تجاري أو اختبار صلاحيات.</li>
      </ol>
      <p class="mt-2 leading-7">في مشروع حقيقي، لا تفسّر 404 من قراءة عابرة أو قائمة ناقصة بأنه لم يُحفظ: قد يكون العمل ما زال جاريًا أو محجوبًا. هنا نعرف انتهاء المعالج وطبيعة القراءة بسبب العقد الاصطناعي. سجّل «نتيجة الكتابة غير مؤكدة» عند إلغاء العميل، وتحقق من الحالة من مسار مأذون وفق عقد مشروعك؛ إذا كان إلغاء العملية نفسها مطلوبًا فله عقد وإثبات منفصلان.</p>
    </details>
    <p class="mt-2 leading-7">سجّل ترتيب الأحداث ونتيجة القراءة وعدد عمليات الكتابة في <bdi dir="ltr">docs/FRONTEND_API_INTEGRATION.md</bdi>. لا يثبت المختبر rollback أو اتصال قاعدة بيانات أو ذرية معاملات أو مزامنة متعددة العمليات أو نتيجة عقد مشروعك الفعلي. المثال الإضافي قابل للنسخ وليس تنزيلًا مستقلاً.</p>
    <div class="flex flex-wrap gap-3 mt-2">
      <a href="#fetch-status-local-lab" class="inline-flex min-h-[44px] items-center underline">راجع إلغاء القراءة قبل الإرسال</a>
      <a href="#api-replay-key-proof" class="inline-flex min-h-[44px] items-center underline">راجع مفتاح منع التكرار بعد فقدان الرد</a>
    </div>
    <p><a href="#integration-response-body-proof" class="inline-flex min-h-[44px] items-center underline">وين صار الإلغاء؟ قارن مع إلغاء قراءة الجسم بعد وصول 200</a></p>
    ${integrationDecisionReturn('api-abort-write-proof')}
    <!-- reader-example-return:api-abort-write-proof -->
  </section>

  <section class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-4 sm:p-5" aria-labelledby="api-replay-key-proof">
    <h4 id="api-replay-key-proof" class="text-lg font-black">مختبر HTTP: نفس المفتاح، مش عملية جديدة</h4>
    <p class="mt-2 leading-7">نفترض API تدريبيًا مستقلًا من مستخدم تمثيلي واحد. عقده يعرّف مفتاح منع التكرار <bdi dir="ltr"><code>Idempotency-Key</code></bdi> للطلب <bdi dir="ltr"><code>POST /demo</code></bdi>، وجسمًا نصيًا إما CAMERA أو MIC. الخادم يتذكر السجل والجسم في الذاكرة. في هذا العقد فقط يعيد نفس المفتاح ونفس الجسم نتيجة الإنشاء الأصلية 201، ويرفض تغيير الجسم بالمفتاح نفسه بـ409. المفتاح الجديد يمثل عملية مستقلة؛ هذه ليست قواعد BorrowHub ولا رموزًا إلزامية لكل API.</p>
    <p class="mt-2 leading-7"><strong>توقّع:</strong> لو سجّل الخادم CAMERA ثم قطع الاتصال قبل أي رد، هل يساوي رفض <code dir="ltr">fetch</code> عدم وجود سجل؟ وماذا يحدث إذا غيّرت المفتاح بدل الاحتفاظ به؟</p>
    <p class="mt-2 leading-7">انسخ الكود إلى ملف جديد <bdi dir="ltr"><code>replay_key_lab.mjs</code></bdi> وشغّله بـ <bdi dir="ltr"><code>node replay_key_lab.mjs</code></bdi> على Node.js 22 أو أحدث. يفتح خادمًا محليًا على <bdi dir="ltr"><code>127.0.0.1</code></bdi> بمنفذ عشوائي، ويقطع أول رد للمفتاح A عمدًا بعد تسجيله في الذاكرة. خمسة طلبات متسلسلة فقط، لا اتصال خارجي أو قاعدة بيانات أو بيانات حقيقية. لا تشغّله كخادم مشروعك.</p>
    ${copyableCode(replayKeyLab, 'نسخ مختبر مفتاح منع التكرار', 'JavaScript · replay_key_lab.mjs · HTTP محلي')}
    <details class="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
      <summary class="min-h-[44px] cursor-pointer py-2 font-bold">اكشف النتيجة المتوقعة لكل طلب</summary>
      <ol class="mt-2 space-y-2 list-decimal list-inside text-sm leading-7">
        <li>أول POST بالمفتاح A: رفض fetch بعد قطع الاتصال. فحص الخادم يؤكد سجلًا واحدًا بالمعرّف 1.</li>
        <li>GET بالمفتاح A: 200 والمعرّف 1، من دون إنشاء إضافي. في هذا المثال يكفي عرض السجل للمستخدم بدل إعادة الكتابة.</li>
        <li>نعيد POST عمدًا لاختبار العقد: المفتاح A والجسم نفسه يعيدان 201 والمعرّف 1، وما زال سجل واحد فقط.</li>
        <li>نفس المفتاح A مع MIC: 409 ويبقى CAMERA محفوظًا. لا تغيّر المفتاح تلقائيًا لتجاوز التعارض.</li>
        <li>طلب مستقل بالمفتاح B والجسم CAMERA: 201 والمعرّف 2، سجلان. المفتاح الجديد قد ينشئ عملية ثانية.</li>
      </ol>
      <p class="mt-2 text-sm leading-7">هذه النتائج متوقعة حتى تشغّل الكود بنفسك وتقارن الردود والمعرّفات وعدد عمليات الإنشاء الفعلية، لا تطابق رمز HTTP وحده.</p>
    </details>
    <p class="mt-3 leading-7"><strong>حدود الدليل:</strong> مفتاح منع التكرار ليس تصريح وصول ولا وعدًا من HTTP وحده. الاختبار متسلسل وفي ذاكرة عملية واحدة؛ لا يثبت التزامن أو الاستمرار بعد إعادة التشغيل أو انتهاء صلاحية المفتاح أو أثرًا في قاعدة بيانات. في مشروعك وثّق نطاق المفتاح حسب الهوية المصرّح لها والعملية، والحمولة، وفترة صلاحيته، وثبات تسجيل المفتاح والسجل معًا، واختبر الطلبات المتزامنة وفشل العملية وفق العقد. إذا لم يدعم الخادم ذلك، لا تفترض أن إرسال الترويسة كافٍ. <a href="https://www.rfc-editor.org/rfc/rfc9110.html#section-9.2.2" class="underline">مرجع HTTP لإعادة المحاولة</a>.</p>
    ${integrationDecisionReturn('api-replay-key-proof')}
    <!-- reader-example-return:api-replay-key-proof -->
  </section>

  <section class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 sm:p-5" aria-labelledby="integration-notification-status-proof">
    <h4 id="integration-notification-status-proof" class="text-lg font-black">تدريب: الموعد انحفظ، والإشعار فشل. شو يظهر عند فتح السجل من جديد؟</h4>
    <p class="mt-2 leading-7">في منصة جلسات تدريب افتراضية، اتفقنا أن حفظ الموعد ونتيجة إرسال إشعار التغيير عمليتان منفصلتان. الإشعار له معرّف مرتبط بتغيير الموعد نفسه، وحالة الإرسال تُقرأ من مصدر اختبار موثوق. نجاح الحفظ لا يعني أن المستفيد وصلته الرسالة. هذه قاعدة المثال فقط، لا ميزة جديدة في BorrowHub ولا افتراض عن كل تطبيق.</p>
    <ol class="mt-3 list-decimal space-y-2 ps-5 text-sm leading-7">
      <li><strong>Given:</strong> الموعد الاصطناعي <bdi dir="ltr">A-17</bdi> تغيّر إلى الأربعاء. قراءة مأذونة من مصدر الاختبار أكّدت الحفظ لنفس السجل. حالة الإشعار <bdi dir="ltr">N-41</bdi> لهذا التغيير هي <bdi dir="ltr">FAILED</bdi>؛ سببها مسجّل لدى خدمة التدريب المصطنعة.</li>
      <li><strong>When:</strong> ظهرت رسالة نجاح الحفظ، وبعدها خرج المستخدم من الصفحة وفتح نفس الموعد من جديد. هذه المرة انمسحت رسالة التنبيه المؤقتة من الواجهة، ونقرأ الموعد وحالة الإشعار من جديد.</li>
      <li><strong>Then:</strong> يظل الأربعاء محفوظًا، وتظهر حالة فشل إرسال الإشعار في تفاصيل نفس الموعد، وليس في لوحة سجلات المطوّر وحدها. لا تعرض «تعذّر حفظ الموعد»، ولا تنشئ موعدًا جديدًا.</li>
    </ol>
    <div class="mt-3 grid gap-2 sm:grid-cols-2">
      <div class="min-w-0 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3"><strong>عرض ناقص (يخالف العقد)</strong><p class="mt-1 text-sm leading-7">الأربعاء · تم الحفظ. لا ذكر للإشعار بعد العودة، مع أننا قرأنا أن إرساله فشل.</p></div>
      <div class="min-w-0 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3"><strong>عرض متوقع (مستقل عن الرسالة المؤقتة)</strong><p class="mt-1 text-sm leading-7">الأربعاء · الموعد محفوظ.<br>تعذّر إرسال الإشعار. راجع حالته.</p></div>
    </div>
    <details class="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-2 sm:p-3">
      <summary class="min-h-[44px] cursor-pointer py-2 font-bold focus-visible:outline-2 focus-visible:outline-offset-2">قارن ثلاث قراءات عند إعادة فتح نفس الموعد</summary>
      <ol class="mt-2 list-decimal space-y-3 ps-5 text-sm leading-7">
        <li><bdi dir="ltr">A-17 / N-41 / FAILED</bdi>: الحفظ مؤكد وفشل إرسال الإشعار معروف لهذا التغيير. لا تخفِ الحالة لمجرد انتهاء رسالة الواجهة المؤقتة.</li>
        <li><bdi dir="ltr">A-17 / N-41 / QUEUED</bdi>: الحفظ مؤكد والإشعار بانتظار الإرسال، مش دليل وصول. لا تقل للمستخدم إن المستفيد استلمه.</li>
        <li><bdi dir="ltr">A-17 / N-41 / Unknown</bdi>: الحفظ مؤكد لكن قراءة حالة الإشعار تعذّرت. اعرض «حالة الإشعار الحالية غير مؤكّدة». إذا عرضت آخر حالة معروفة مثل الفشل، وضّح أنها سابقة مع وقتها؛ عدم توفر القراءة الآن لا يثبت نجاح الإرسال أو فشله الآن.</li>
      </ol>
      <p class="mt-2 leading-7">هذه ثلاث حالات اختبار مستقلة لنفس قاعدة العرض، وليست تسلسلًا مفترضًا لحالات Send. جرّب كل حالة بإعادة فتح الصفحة، واقرأ معرّف الموعد ومعرّف الإشعار المرتبط بتغييره، لا حالة أي إشعار قديم لموعد آخر. سجّل من أين جاءت كل قراءة ومتى وما ظهر للمستخدم.</p>
    </details>
    <p class="mt-3 leading-7">إن سمح العقد بإعادة الإرسال، اختبر الإجراء المخصص للإشعار المرتبط بالموعد نفسه في بيئة معزولة وبقناة تمثيلية فقط. لا تعِد عمل حفظ الموعد لتدارك فشل الإشعار. منع تكرار أثر الإرسال ومعنى «وصل للمستفيد» يحتاجان عقدًا ودليلًا مستقلين؛ لم ننفّذ إرسالًا أو إعادة إرسال أو اختبارًا فعليًا هنا. في <bdi dir="ltr"><code>docs/FRONTEND_API_INTEGRATION.md</code></bdi> افصل النتيجة المقروءة للحفظ عن حالة الإشعار وعن ظهورها بعد إعادة فتح الصفحة، وسجّل «لم يُنفّذ» حتى تختبرها.</p>
    <a href="/learn/services-selectors#services-outbox-retry-proof" class="inline-flex min-h-[44px] items-center rounded-md px-1 font-bold underline focus-visible:outline-2 focus-visible:outline-offset-2">راجع في درس Services سجل التنبيه الدائم ومنع تكرار الأثر</a>
    ${integrationDecisionReturn('integration-notification-status-proof')}
    <!-- reader-example-return:integration-notification-status-proof -->
  </section>

  <section class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 sm:p-5" aria-labelledby="integration-session-switch-proof">
    <h4 id="integration-session-switch-proof" class="text-lg font-black">تدريب: تبدّل الحساب، لكن رد القراءة القديم وصل متأخرًا</h4>
    <p class="mt-2 leading-7">في تطبيق تدريبي يعرض ملاحظات خاصة، الحسابان الاصطناعيان A وB مسموح لكل منهما بقراءة ملاحظاته فقط، من نفس المسار <bdi dir="ltr"><code>GET /demo/notes</code></bdi>. ليكن رد A هو <bdi dir="ltr">N-A</bdi> ورد B هو <bdi dir="ltr">N-B</bdi>؛ لا نستخدم حسابات أو ملاحظات حقيقية. نفترض أن خادم الاختبار أجاز القراءة وقت الطلب، لكن توقيت وصول الرد للمتصفح يمكن أن يختلف عن توقيت تبدّل الجلسة.</p>
    <ol class="mt-3 list-decimal space-y-2 ps-5 text-sm leading-7">
      <li>افتح الحساب A؛ ظهرت <bdi dir="ltr">N-A</bdi>. ابدأ قراءة تحديث ثانية واجعل الرد ينتظر في مصدر الاختبار.</li>
      <li>أكمل تسجيل الخروج ثم الدخول إلى B في المتصفح نفسه. الطلب القديم ما زال معلقًا.</li>
      <li>أكمل قراءة B أولًا حتى تظهر <bdi dir="ltr">N-B</bdi>، ثم حرّر رد A القديم، وهو 200 بجسم صحيح من منظور الطلب السابق.</li>
    </ol>
    <p class="mt-3 leading-7"><strong>توقّع:</strong> هل يكفي أنه آخر رد وصل؟ شو المفروض يظهر قبل وصول B وبعد وصول A؟</p>
    <p class="mt-3 leading-7">انسخ <bdi dir="ltr"><code>session_switch_lab.mjs</code></bdi> إلى ملف جديد، وشغّله بـ <bdi dir="ltr"><code>node session_switch_lab.mjs</code></bdi> على Node.js 22 أو أحدث. النموذج يحتفظ بحالة عرض فقط في الذاكرة، ويستخدم وعودًا نتحكم في وقت حسمها لتجربة ترتيب الردود دون شبكة أو مؤقتات. كل دورة جلسة تزيد generation، وكل قراءة داخلها تزيد latest؛ العددان ليسا رموز مصادقة. نتحقق من الحالة كاملة، لا من ظهور B وحده.</p>
    ${copyableCode(sessionSwitchLab, 'نسخ مختبر تبديل الجلسة', 'JavaScript · session_switch_lab.mjs · Node.js محلي')}
    <p class="mt-2 leading-7"><strong>جرّب كسر النموذج:</strong> في نسخة التدريب فقط، أزل مقارنة generation مع إبقاء الحساب ورقم الطلب. سيكشف الاختبار عودة A في جلسة جديدة لها رقم طلب مطابق. أزل مقارنة latest وحدها لتلاحظ رجوع القراءة الأقدم من الجلسة نفسها. وأزل حماية مسار الخطأ لتلاحظ أثر خطأ A المتأخر. علامة الخروج غير الصفرية هنا تعني أن تأكيد الحالة لم يتحقق؛ أعد الكود الأصلي وقارن المخرجات.</p>
    <p class="mt-2 text-sm leading-7">هذا نموذج حالة JavaScript مضبوط التسلسل، لا يفتح صفحة أو يجري طلب HTTP أو يسجل دخولًا. نجاحه لا يضمن أن كل مواضع عرض بيانات مشروعك تستخدم القاعدة، ولا يثبت إلغاء الجلسة من الخادم.</p>
    <details class="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-2 sm:p-3">
      <summary class="min-h-[44px] cursor-pointer py-2 font-bold focus-visible:outline-2 focus-visible:outline-offset-2">اكشف المتوقع في حدود كل جلسة</summary>
      <ol class="mt-2 list-decimal space-y-3 ps-5 text-sm leading-7">
        <li><strong>بعد انتهاء جلسة A:</strong> أزل بيانات A الخاصة من العرض. عند انتظار قراءة B لا تعرض <bdi dir="ltr">N-A</bdi> حتى لحظة قصيرة؛ اعرض انتظارًا مناسبًا بدل قائمة تخص الحساب السابق.</li>
        <li><strong>بعد رد B الصحيح:</strong> تظهر <bdi dir="ltr">N-B</bdi> فقط؛ الرد المتوقع مرتبط بطلب B وجلسة B الحالية.</li>
        <li><strong>بعد وصول رد A القديم:</strong> تبقى <bdi dir="ltr">N-B</bdi> فقط. حتى الرد الصحيح 200 لا ينتمي للجلسة الحالية. كرر السيناريو مع خطأ متأخر من A أيضًا: لا يمحو بيانات B ولا يستبدلها برسالة خطأ قديمة.</li>
        <li><strong>حتى لو عاد A نفسه:</strong> تسجيل دخول جديد يعني دورة جلسة جديدة؛ مقارنة اسم الحساب أو المسار وحدها لا تميز ردًا من الجلسة التي انتهت. افحص هوية دورة الجلسة ومصدر الطلب الحالي قبل تطبيق الرد.</li>
      </ol>
      <p class="mt-2 leading-7">أعد التجربة بترتيب وصول معاكس: حرّر رد A بينما B ما زال ينتظر. يجب أن يبقى عرض الانتظار الخاص بـB دون بيانات A؛ ثم تظهر بيانات B عندما تصل. استخدم إشارة من مصدر الاختبار لترتيب الردود، وليس انتظارًا عشوائيًا. لا تعتبر إلغاء الطلب وحده دليلًا: قد يكون الرد وصل قبل الإلغاء أو بدأ تفسيره. تجاهل نتيجة الجلسة المنتهية حتى عند نجاحها.</p>
    </details>
    <p class="mt-3 leading-7"><strong>دليل مشروعك:</strong> في <bdi dir="ltr"><code>docs/FRONTEND_API_INTEGRATION.md</code></bdi> سجّل معرفات الجلسات التدريبية غير السرية، ترتيب الطلبات والردود، وما ظهر قبل وبعد كل رد. افصل اختبار عزل عرض الواجهة عن فحص صلاحيات الخادم، والمخبأ وسلوك الرجوع وإعادة التحميل. حذف بيانات الواجهة ليس إبطالًا لجلسة الخادم. لا تحفظ رمز دخول أو ملاحظات حقيقية في الدليل. هذا تصميم تجربة ولم ننفّذ تسجيل دخول أو قراءة محمية أو اختبار صلاحيات فعليًا؛ سجّل «لم يُنفّذ» حتى تشغّل حالاتك المأذونة.</p>
    <a href="/learn/auth-permissions#auth-scoped-pages-proof" class="inline-flex min-h-[44px] items-center rounded-md px-1 font-bold underline focus-visible:outline-2 focus-visible:outline-offset-2">راجع نطاق قراءة السجلات وصلاحيات الخادم في درس Auth</a>
    <p class="mt-2 leading-7"><strong>تجربة مستقلة: أحدث طلب لأي لوحة؟</strong> داخل الجلسة A تبدأ قراءة الملاحظات ثم التنبيهات. الطلب الأحدث للوحة التنبيهات لا يلغي قراءة الملاحظات؛ نحفظ رقم أحدث طلب لكل مصدر مستقل، لا رقمًا وحيدًا للعرض كله. عند حسم الملاحظات أولًا تظهر N-A بينما التنبيهات معلّقة. إذا بدأنا قراءتين جديدتين للملاحظات، نتجاهل القديمة مع إبقاء التنبيهات W-A كما هي. عند انتهاء الجلسة تُزال نتيجتا اللوحتين، وخطأ تنبيه A المتأخر لا يغيّر انتظار تنبيهات B أو ملاحظاته. حتى عودة A مع إعادة استعمال رقم الطلب تتطلب دورة جلسة جديدة.</p>
    <p class="mt-2 leading-7">هذا التقسيم حسب اللوحات قرار العينة المستقلة؛ لو كانت القراءات جزءًا من نتيجة واحدة فحدّد عقدها قبل اختيار نطاق أحدث طلب. جرّب مقارنة رقم الطلب بالعداد العام بدل أحدث رقم للوحة: يفشل فحص الملاحظات المستقلة. لا تثبت العينة هوية البيانات التي يعيدها الخادم أو صلاحية القراءة أو إبطال الجلسة؛ لا HTTP أو مصادقة أو واجهة حقيقية.</p>
    ${integrationDecisionReturn('integration-session-switch-proof')}
    <!-- reader-example-return:integration-session-switch-proof -->
  </section>

  <div class="callout warning my-6">
    <div class="callout-header"><span class="callout-icon">⚠️</span><span>الفشل ليس نجاحًا مخفيًا</span></div>
    <p class="leading-7">إذا فشل الطلب أو بقيت نتيجته غير مؤكدة، لا تمسح النموذج ولا تحدث بيانات القائمة كأن العملية تمت. اعرض رسالة آمنة متسقة مع استجابة العقد، احتفظ بالمدخلات التي يمكن إعادة استخدامها، ولا تعرض stack trace أو تفاصيل قاعدة البيانات. النجاح يعني استجابة صحيحة من API الحقيقي وواجهة تعرض نتيجتها، أما تشغيل الواجهة وحدها فيثبت واجهة فقط.</p>
  </div>
</section>
`;

const frontendMockTest = `test('shows the contract-defined conflict state', async ({ page }) => {
  // Route interception replaces the API: this demonstrates Frontend behavior only.
  await page.route(API_ROUTE, (route) => route.fulfill({
    status: CONTRACT_CONFLICT_STATUS,
    contentType: 'application/json',
    body: JSON.stringify(CONTRACT_CONFLICT_BODY),
  }));

  await page.goto(FEATURE_ROUTE);
  await page.getByRole('button', { name: SUBMIT_LABEL }).click();
  await expect(page.getByRole('alert')).toContainText(EXPECTED_UI_MESSAGE);
});`;

const rejectionSnapshotLab = `# Run the evidence checks, not just the example output.
if not __debug__:
    raise SystemExit("Checks not run: disable -O and unset PYTHONOPTIMIZE, then rerun.")

import sqlite3
from contextlib import closing

FIXTURE = [
    ("L-01", "CAMERA", "approved"),
    ("L-02", "MIC", "approved"),
]
EXPECTED_REPLY = (409, {"error": "unavailable"})

def snapshot(db):
    return db.execute(
        "SELECT id, item, status FROM loans ORDER BY id"
    ).fetchall()

def reject_correctly(db):
    # Simulated rejection result, not an HTTP endpoint.
    return 409, {"error": "unavailable"}

def reject_with_bug(db):
    # Intentional defect: changes an unrelated synthetic loan.
    with db:
        db.execute(
            "UPDATE loans SET status = ? WHERE id = ?",
            ("cancelled", "L-02"),
        )
    return 409, {"error": "unavailable"}

def check_reply_and_count(db, reply, before):
    assert reply == EXPECTED_REPLY
    count = db.execute("SELECT COUNT(*) FROM loans").fetchone()[0]
    assert count == len(before), "Row count changed"

def check_reply_and_rows(db, reply, before):
    check_reply_and_count(db, reply, before)
    assert snapshot(db) == before, "Existing row changed"

def run_once(handler, check):
    # Independent fresh test database for every case.
    with closing(sqlite3.connect(":memory:")) as db:
        db.execute(
            "CREATE TABLE loans (id TEXT PRIMARY KEY, item TEXT, status TEXT)"
        )
        db.executemany("INSERT INTO loans VALUES (?, ?, ?)", FIXTURE)
        db.commit()
        before = snapshot(db)
        assert before == FIXTURE
        reply = handler(db)
        try:
            check(db, reply, before)
        except AssertionError as error:
            print("before:", before)
            print("after: ", snapshot(db))
            return "Failed: " + str(error)
        return "Passed"

for label, handler, check, expected in [
    ("correct / count", reject_correctly, check_reply_and_count, "Passed"),
    ("bug / count", reject_with_bug, check_reply_and_count, "Passed"),
    ("correct / rows", reject_correctly, check_reply_and_rows, "Passed"),
    ("bug / rows", reject_with_bug, check_reply_and_rows,
     "Failed: Existing row changed"),
]:
    result = run_once(handler, check)
    print(label + ": " + result)
    assert result == expected, (label, result)
`;

const testIsolationLab = `if not __debug__:
    raise SystemExit("Checks not run: disable -O and unset PYTHONOPTIMIZE, then rerun.")

import io
import unittest

def reserve(records, request_id):
    if request_id in records:
        return "duplicate"
    records.add(request_id)
    return "created"

class SharedTests(unittest.TestCase):
    records = set()

    def test_create(self):
        self.assertEqual(reserve(self.records, "R-01"), "created")
        self.assertEqual(self.records, {"R-01"})

    def test_duplicate(self):
        # Wrong: assumes test_create already ran.
        self.assertEqual(reserve(self.records, "R-01"), "duplicate")
        self.assertEqual(self.records, {"R-01"})

class IsolatedTests(unittest.TestCase):
    def setUp(self):
        self.records = set()

    def test_create(self):
        self.assertEqual(reserve(self.records, "R-01"), "created")
        self.assertEqual(self.records, {"R-01"})

    def test_duplicate(self):
        # Given an existing training record.
        self.records.add("R-01")
        before = self.records.copy()
        self.assertEqual(reserve(self.records, "R-01"), "duplicate")
        self.assertEqual(self.records, before)

def run(label, case, names, expected_failures):
    # Reset only the shared synthetic set between runs.
    SharedTests.records.clear()
    suite = unittest.TestSuite(case(name) for name in names)
    result = unittest.TextTestRunner(stream=io.StringIO()).run(suite)
    failures = [test.id().split(".")[-1] for test, _ in result.failures]
    print(label, "ran:", result.testsRun, "failed:", failures)
    assert result.testsRun == len(names)
    assert result.errors == []
    assert failures == expected_failures
    assert result.wasSuccessful() == (not expected_failures)

forward = ["test_create", "test_duplicate"]
reverse = list(reversed(forward))
single = ["test_duplicate"]
run("shared forward", SharedTests, forward, [])
run("shared reverse", SharedTests, reverse, reverse)
run("shared alone", SharedTests, single, single)
run("isolated forward", IsolatedTests, forward, [])
run("isolated reverse", IsolatedTests, reverse, [])
run("isolated alone", IsolatedTests, single, [])

# A separate lifecycle fixture, not a real file or database resource.
def run_lifecycle(label, register, setup_failure,
                  expected_events, expected_left, errors, failures):
    resources = {"KEEP"}  # An unrelated resource must survive.
    events = []

    class Fixture(unittest.TestCase):
        def release(self, token):
            events.append("cleanup-" + token)
            resources.remove(token)

        def setUp(self):
            resources.add("A")
            events.append("open-A")
            if register:
                self.addCleanup(self.release, "A")
            if setup_failure:
                raise RuntimeError("fixture setup failed")
            resources.add("B")
            events.append("open-B")
            if register:
                self.addCleanup(self.release, "B")

        def tearDown(self):
            events.append("tearDown")
            if not register:
                self.release("A")

        def test_body(self):
            events.append("body")
            self.fail("intentional body failure")

    result = unittest.TextTestRunner(stream=io.StringIO()).run(
        unittest.TestSuite([Fixture("test_body")]))
    assert result.testsRun == 1
    assert len(result.errors) == errors
    assert len(result.failures) == failures
    assert not result.wasSuccessful()
    if setup_failure:
        assert "RuntimeError: fixture setup failed" in result.errors[0][1]
    else:
        assert "AssertionError: intentional body failure" in result.failures[0][1]
    assert events == expected_events
    assert sorted(resources) == expected_left
    print(label, "ran=1 body=" + str(events.count("body")),
          "errors=" + str(errors), "failures=" + str(failures),
          "events=" + ",".join(events), "left=" + ",".join(sorted(resources)))

run_lifecycle("setup error / tearDown only", False, True,
              ["open-A"], ["A", "KEEP"], 1, 0)
run_lifecycle("setup error / registered cleanup", True, True,
              ["open-A", "cleanup-A"], ["KEEP"], 1, 0)
run_lifecycle("body failure / registered cleanup", True, False,
              ["open-A", "open-B", "body", "tearDown", "cleanup-B", "cleanup-A"],
              ["KEEP"], 0, 1)
print("fixture comparison: OK")`;

const testStrengthLab = `if not __debug__:
    raise SystemExit("Checks not run: disable -O and unset PYTHONOPTIMIZE, then rerun.")

import io
import sys
import unittest

def badge(archived):
    return "archived" if archived else "active"

def broken_badge(archived):
    return "active"

def run(label, implementation, inputs, exact, expected_failures):
    seen = []
    lines = set()
    check = unittest.TestCase()

    def verify(flag):
        seen.append(flag)
        actual = implementation(flag)
        if exact:
            check.assertEqual(actual, "archived" if flag else "active")
        else:
            check.assertIn(actual, {"active", "archived"})

    suite = unittest.TestSuite(
        unittest.FunctionTestCase(lambda flag=flag: verify(flag))
        for flag in inputs
    )

    def tracer(frame, event, arg):
        if frame.f_code is implementation.__code__ and event == "line":
            lines.add(frame.f_lineno)
        return tracer

    previous = sys.gettrace()
    try:
        sys.settrace(tracer)
        result = unittest.TextTestRunner(stream=io.StringIO()).run(suite)
    finally:
        sys.settrace(previous)

    # Each authored implementation has exactly one executable body line.
    assert lines == {implementation.__code__.co_firstlineno + 1}
    assert seen == inputs
    assert result.testsRun == len(inputs) and not result.errors
    assert len(result.failures) == expected_failures
    print(label, "tests=" + str(result.testsRun),
          "failures=" + str(len(result.failures)),
          "body-lines=1/1", "inputs=" + str(seen))

for name, implementation in [("correct", badge), ("broken", broken_badge)]:
    run(name + "/one-input", implementation, [False], True, 0)
    run(name + "/weak-two-inputs", implementation, [False, True], False, 0)
    run(name + "/exact-two-inputs", implementation, [False, True], True,
        1 if name == "broken" else 0)
print("application / database / whole-project coverage: NOT RUN")`;

const testPairwiseLab = `if not __debug__:
    raise SystemExit("Checks not run: disable -O and unset PYTHONOPTIMIZE, then rerun.")

from itertools import combinations, product

# 0/1: language en/ar, layout wide/compact, connection online/offline.
expected = {
    (0, 0, 0): ("en", "wide", "online"),
    (0, 0, 1): ("en", "wide", "offline"),
    (0, 1, 0): ("en", "compact", "online"),
    (0, 1, 1): ("en", "compact", "offline"),
    (1, 0, 0): ("ar", "wide", "online"),
    (1, 0, 1): ("ar", "wide", "offline"),
    (1, 1, 0): ("ar", "compact", "online"),
    (1, 1, 1): ("ar", "compact", "offline"),
}

def banner(ar, compact, offline):
    return ("ar" if ar else "en",
            "compact" if compact else "wide",
            "offline" if offline else "online")

def broken_banner(ar, compact, offline):
    if ar and compact and offline:
        return ("ar", "compact", "hidden")
    return banner(ar, compact, offline)

all_cases = list(product((0, 1), repeat=3))
pairwise = [(0, 0, 0), (0, 1, 1), (1, 0, 1), (1, 1, 0)]
assert set(all_cases) == set(expected)
assert len(pairwise) == len(set(pairwise)) == 4

for a, b in combinations(range(3), 2):
    covered = {(case[a], case[b]) for case in pairwise}
    assert covered == set(product((0, 1), repeat=2))
    print(f"axes {a+1}-{b+1}: {len(covered)}/4 pairs")

def label(case):
    return "".join(map(str, case))

missing = sorted(set(all_cases) - set(pairwise))
print("not run in pairwise:", ", ".join(map(label, missing)))

for name, fn in [("correct", banner), ("broken", broken_banner)]:
    for suite, cases in [("pairwise", pairwise), ("all", all_cases)]:
        failed = [case for case in cases if fn(*case) != expected[case]]
        planned_failure = [(1, 1, 1)] if name == "broken" and suite == "all" else []
        assert failed == planned_failure
        print(f"{name}/{suite}: {len(cases)-len(failed)}/{len(cases)} passed")
        for case in failed:
            print(label(case), "expected", expected[case], "actual", fn(*case))

# A separate fictional acceptance contract: delivery pickup/courier,
# address absent/supplied, receipt digital/paper. Courier requires address.
# The expected success and denial cases are specified independently of code.
success_cases = {
    (0, 0, 0), (0, 0, 1), (0, 1, 0), (0, 1, 1),
    (1, 1, 0), (1, 1, 1),
}
negative_cases = {(1, 0, 0), (1, 0, 1)}
assert success_cases | negative_cases == set(all_cases)
assert not (success_cases & negative_cases)

def pair_keys(cases):
    return {(a, b, case[a], case[b])
            for a, b in combinations(range(3), 2) for case in cases}

# Missing address with courier is outside the SUCCESS pair universe.
possible_pairs = pair_keys(success_cases)
raw_pairs = pair_keys(all_cases)
assert raw_pairs - possible_pairs == {(0, 1, 1, 0)}
assert len(possible_pairs) == 11 and len(raw_pairs) == 12

success_plan = [(0, 0, 0), (0, 0, 1), (0, 1, 0), (1, 1, 0), (1, 1, 1)]
assert len(success_plan) == len(set(success_plan)) == 5
assert set(success_plan) <= success_cases
covered_pairs = pair_keys(success_plan)
assert covered_pairs == possible_pairs
missing_success = sorted(success_cases - set(success_plan))
assert missing_success == [(0, 1, 1)]

def order_decision(courier, has_address, paper):
    return "missing-address" if courier and not has_address else "eligible"

observed_success = [order_decision(*case) for case in success_plan]
assert observed_success == ["eligible"] * 5
observed_negative = [order_decision(*case) for case in sorted(negative_cases)]
assert observed_negative == ["missing-address", "missing-address"]
print(f"constrained success pairs: {len(covered_pairs)}/{len(possible_pairs)} (raw {len(raw_pairs)})")
print(f"success coverage: {len(observed_success)}/{len(success_cases)} run; pass: {len(observed_success)}/{len(success_plan)}")
print("success NOT RUN:", ", ".join(map(label, missing_success)))
print("outside success scope:", ", ".join(map(label, sorted(negative_cases))))
print(f"negative contract tests: {len(observed_negative)}/2 passed")
print("browser / app / storage: NOT RUN")`;

const testExpectedFailureLab = `if not __debug__:
    raise SystemExit("Checks not run: disable -O and unset PYTHONOPTIMIZE, then rerun.")

import unittest

def run(label, mode, marked):
    seen = []

    class Cases(unittest.TestCase):
        def test_catalog(self):
            seen.append("catalog")
            self.assertEqual(["R1"], ["R1"])

        def test_saved_title(self):
            seen.append("saved-title")
            if mode == "unavailable":
                raise RuntimeError("synthetic reader unavailable")
            actual = "draft" if mode == "broken" else "approved"
            self.assertEqual(actual, "approved")

        @unittest.skip("second role fixture not prepared")
        def test_second_role(self):
            seen.append("second-role")
            self.fail("skipped body must not execute")

    if marked:
        Cases.test_saved_title = unittest.expectedFailure(Cases.test_saved_title)
    suite = unittest.TestSuite([
        Cases("test_catalog"), Cases("test_saved_title"),
        Cases("test_second_role"),
    ])
    class RecordedResult(unittest.TestResult):
        def __init__(self):
            super().__init__()
            self.expected_failure_types = []

        def addExpectedFailure(self, test, err):
            self.expected_failure_types.append(err[0].__name__)
            super().addExpectedFailure(test, err)

    result = RecordedResult()
    suite.run(result)
    # These five fixtures have exactly one outcome per test, no subtests.
    failed, errors, skipped = (len(result.failures), len(result.errors),
                               len(result.skipped))
    xfail, xpass = len(result.expectedFailures), len(result.unexpectedSuccesses)
    normal = result.testsRun - failed - errors - skipped - xfail - xpass
    kind = result.expected_failure_types[0] if xfail else "-"
    assert seen == ["catalog", "saved-title"]
    actual = (result.testsRun, normal, failed, errors, skipped,
              xfail, xpass, result.wasSuccessful(), kind)
    print(f"{label}: tests={result.testsRun} pass={normal} fail={failed} "
          f"errors={errors} skipped={skipped} xfail={xfail} xpass={xpass} "
          f"suite_ok={result.wasSuccessful()} reason={kind}")
    return actual

observed = run("plain-broken", "broken", False)
assert observed == (3,1,1,0,1,0,0,False,"-")
observed = run("marked-broken", "broken", True)
assert observed == (3,1,0,0,1,1,0,True,"AssertionError")
observed = run("marked-unavailable", "unavailable", True)
assert observed == (3,1,0,0,1,1,0,True,"RuntimeError")
observed = run("marked-fixed", "fixed", True)
assert observed == (3,1,0,0,1,0,1,False,"-")
observed = run("reviewed-fixed", "fixed", False)
assert observed == (3,2,0,0,1,0,0,True,"-")
print("second-role body: NOT RUN in all cases")

# A separate experiment: one test method, three subtests.
def run_subtests(label, values):
    seen = []

    class Rows(unittest.TestCase):
        def test_rows(self):
            for record, actual in values:
                with self.subTest(record=record):
                    seen.append(record)
                    self.assertEqual(actual, "approved")

    class SubcaseResult(unittest.TestResult):
        def __init__(self):
            super().__init__()
            self.subcases = []
            self.parent_pass = 0

        def addSuccess(self, test):
            self.parent_pass += 1
            super().addSuccess(test)

        def addSubTest(self, test, subtest, err):
            status = "OK" if err is None else err[0].__name__
            self.subcases.append((subtest.id(), status))
            super().addSubTest(test, subtest, err)

    result = SubcaseResult()
    unittest.TestSuite([Rows("test_rows")]).run(result)
    # Check identities independently of the number of methods.
    assert seen == ["R-A", "R-B", "R-C"]
    assert len(result.subcases) == 3
    outcomes = []
    for record, (identity, status) in zip(seen, result.subcases):
        assert identity.endswith(f"(record={record!r})"), identity
        outcomes.append(f"{record}:{status}")
    failed = len(result.failures)
    naive = result.testsRun - failed
    assert result.errors == [] and result.skipped == []
    actual = (result.testsRun, failed, naive, result.parent_pass,
              result.wasSuccessful(), outcomes)
    print(f"{label}: methods={result.testsRun} failures={failed} "
          f"naive={naive} parent_pass={result.parent_pass} "
          f"suite_ok={result.wasSuccessful()}")
    print("subcases:", ", ".join(outcomes))
    return actual

observed = run_subtests("all-good", [
    ("R-A", "approved"), ("R-B", "approved"), ("R-C", "approved"),
])
assert observed == (1, 0, 1, 1, True, ["R-A:OK", "R-B:OK", "R-C:OK"])
observed = run_subtests("two-bad", [
    ("R-A", "draft"), ("R-B", "approved"), ("R-C", "draft"),
])
assert observed == (1, 2, -1, 0, False, [
    "R-A:AssertionError", "R-B:OK", "R-C:AssertionError",
])
print("application / database / CI: NOT RUN")`;

const asyncBoundaryLab = `import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";

// Each mode runs node:test in a separate Node process, no timers,
// project files, extra packages or network.
const child = \`
import test from "node:test";
import assert from "node:assert/strict";
const mode = process.argv[1];
const actual = process.argv[2];
let release;
const gate = new Promise(resolve => { release = resolve; });
let checks = 0;
async function verify() {
  const value = await gate;
  checks += 1;
  assert.equal(value, "approved");
}

if (mode === "detached") {
  let task;
  await test("detached", () => {
    // Intentional defect: this callback returns before the assertion.
    // Capture the late rejection OUTSIDE the test to measure it.
    task = verify().then(() => "OK", error => error.code);
  });
  console.log("AT_END=" + checks);
  release(actual);
  console.log("LATE=" + await task);
  console.log("FINAL_CHECKS=" + checks);
} else {
  await test("awaited", async () => {
    const task = verify();
    release(actual);
    await task;
  });
  console.log("AT_END=" + checks);
  console.log("LATE=-");
  console.log("FINAL_CHECKS=" + checks);
}
\`;

function observe(mode, value, expected) {
  const result = spawnSync(process.execPath, [
    "--test-reporter=tap", "--input-type=module", "-e", child, mode, value
  ], { encoding:"utf8", timeout:10000, env:{PATH:process.env.PATH || ""} });
  assert.equal(result.error, undefined);
  assert.equal(result.signal, null);
  assert.equal(result.stderr, "");
  const lines = result.stdout.split(String.fromCharCode(10));
  const read = prefix => {
    const line = lines.find(text => text.startsWith(prefix));
    assert.ok(line, prefix);
    return line.slice(prefix.length).trim();
  };
  const observed = {
    pass: Number(read("# pass ")), fail: Number(read("# fail ")),
    cancelled: Number(read("# cancelled ")), tests: Number(read("# tests ")),
    skipped: Number(read("# skipped ")), exit: result.status,
    atEnd: Number(read("AT_END=")), late: read("LATE="),
    final: Number(read("FINAL_CHECKS="))
  };
  assert.deepEqual(observed, expected, mode + "/" + value);
  console.log(mode + "/" + value + " pass=" + observed.pass +
    " fail=" + observed.fail + " exit=" + observed.exit +
    " at-end=" + observed.atEnd + " late=" + observed.late +
    " final=" + observed.final);
}

const common = {cancelled:0, tests:1, skipped:0, final:1};
observe("detached","draft",{...common,pass:1,fail:0,exit:0,atEnd:0,late:"ERR_ASSERTION"});
observe("detached","approved",{...common,pass:1,fail:0,exit:0,atEnd:0,late:"OK"});
observe("awaited","draft",{...common,pass:0,fail:1,exit:1,atEnd:1,late:"-"});
observe("awaited","approved",{...common,pass:1,fail:0,exit:0,atEnd:1,late:"-"});
console.log("Fixture comparison OK; application, browser, API and CI NOT RUN");`;

const pipelineStatusLab = `(
set +e  # Continue only to compare the deliberate failures.
set -u
umask 077
lab=$(mktemp -d) || exit 1
trap 'rm -f -- "$lab/without.log" "$lab/with.log"; rmdir -- "$lab"' EXIT

fake_test() {
  printf '%s\\n' 'CASE-01: FAILED (training)'
  return 7
}

set +o pipefail
fake_test | tee "$lab/without.log" > /dev/null
before=("$?" "\${PIPESTATUS[@]}")

set -o pipefail
fake_test | tee "$lab/with.log" > /dev/null
after=("$?" "\${PIPESTATUS[@]}")

printf 'without: pipeline=%s\\n' "\${before[0]}"
printf 'steps: test=%s tee=%s\\n' "\${before[1]}" "\${before[2]}"
printf 'with: pipeline=%s\\n' "\${after[0]}"
printf 'steps: test=%s tee=%s\\n' "\${after[1]}" "\${after[2]}"

[[ "\${before[*]}" == "0 7 0" ]] || exit 1
[[ "\${after[*]}" == "7 7 0" ]] || exit 1
cmp -s "$lab/without.log" "$lab/with.log" || exit 1
echo "logs: identical"
echo "fixture check: OK"
)`;

const emptyLoopLab = `import assert from "node:assert/strict";
import { chromium } from "playwright";

const executablePath = process.env.CHROMIUM_EXECUTABLE;
const browser = await chromium.launch(executablePath ? { executablePath } : {});
const expectedRows = [["R-A", "active"], ["R-B", "active"]];

async function verdict(check) {
  try { await check(); return "pass"; }
  catch (error) {
    if (error.code !== "ERR_ASSERTION") throw error;
    return "fail";
  }
}

async function scenario(rows, status, wantedRows, wantedStatus, hiddenId, hideStatus) {
  const context = await browser.newContext({ offline: true });
  try {
    const page = await context.newPage();
    const html = rows.map(([id, state]) =>
      "<tr" + (id === hiddenId ? " hidden" : "") + "><td>" + id + "</td><td data-state>" + state + "</td></tr>"
    ).join("");
    await page.setContent('<table aria-label="Records"><tbody>' + html +
      '</tbody></table><p role="status"' + (hideStatus ? ' hidden' : '') + '>' + status + '</p>');
    const matches = page.getByRole("table", { name: "Records" }).locator("tbody tr");
    const statusNode = page.locator('[role="status"]');
    let visited = 0;
    const weak = await verdict(async () => {
      for (const row of await matches.all()) {
        visited++;
        assert.equal(await row.locator("[data-state]").textContent(), "active");
      }
    });
    const count = await verdict(async () => {
      assert.equal(await matches.count(), wantedRows.length);
    });
    const exact = await verdict(async () => {
      const values = await matches.evaluateAll(items =>
        items.map(row => [...row.querySelectorAll("td")].map(td => td.textContent))
      );
      assert.deepEqual(values, wantedRows);
      assert.equal(await statusNode.textContent(), wantedStatus);
    });
    // Raw DOM content is not proof that the user can see it.
    const visible = await verdict(async () => {
      for (const row of await matches.all()) {
        assert.equal(await row.isVisible(), true);
      }
      assert.equal(await statusNode.isVisible(), true);
    });
    const contract = exact === "pass" && visible === "pass" ? "pass" : "fail";
    return { visited, weak, count, exact, visible, contract };
  } finally {
    await context.close();
  }
}

try {
  const cases = [
    ["correct", expectedRows, "Ready", expectedRows, "Ready", [2,"pass","pass","pass","pass","pass"]],
    ["missing", [], "Ready", expectedRows, "Ready", [0,"pass","fail","fail","pass","fail"]],
    ["wrong-id", [["R-A","active"],["R-X","active"]], "Ready", expectedRows, "Ready", [2,"pass","pass","fail","pass","fail"]],
    ["wrong-state", [["R-A","active"],["R-B","archived"]], "Ready", expectedRows, "Ready", [2,"fail","pass","fail","pass","fail"]],
    ["empty-ok", [], "No records", [], "No records", [0,"pass","pass","pass","pass","pass"]],
    ["empty-no-message", [], "Ready", [], "No records", [0,"pass","pass","fail","pass","fail"]],
    ["hidden-row", expectedRows, "Ready", expectedRows, "Ready", [2,"pass","pass","pass","fail","fail"], "R-B", false],
    ["hidden-empty-message", [], "No records", [], "No records", [0,"pass","pass","pass","fail","fail"], null, true],
  ];
  for (const [name, rows, status, wantedRows, wantedStatus, expected, hiddenId, hideStatus] of cases) {
    const { visited, weak, count, exact, visible, contract } = await scenario(rows, status, wantedRows, wantedStatus, hiddenId, hideStatus);
    assert.deepEqual([visited, weak, count, exact, visible, contract], expected, name);
    console.log(name + ": checks=" + visited + " weak=" + weak +
      " count=" + count + " exact=" + exact + " visible=" + visible + " contract=" + contract);
  }
  console.log("Static local DOM only; live loading, API and database NOT RUN");
} finally {
  await browser.close();
}`;

const rowIdentityBrowserLab = `import assert from "node:assert/strict";
import { chromium } from "playwright";

// Use the project's installed Playwright browser, or an explicit local binary.
const executablePath = process.env.CHROMIUM_EXECUTABLE;
const browser = await chromium.launch(executablePath ? { executablePath } : {});
const target = "R-B";
const expected = { "R-A": "active", "R-B": "archived" };

async function scenario(order, selector, broken = false) {
  const context = await browser.newContext({ offline: true });
  try {
    const page = await context.newPage();
    const rows = order.map(id =>
      '<tr data-id="' + id + '"><td>' + id + '</td>' +
      '<td data-state>active</td><td><button>Archive</button></td></tr>'
    ).join("");
    await page.setContent(
      '<table aria-label="Training records"><thead><tr><th>ID</th>' +
      '<th>State</th><th>Action</th></tr></thead><tbody>' + rows +
      '</tbody></table><p role="status">Ready</p>' +
      '<script>for(const button of document.querySelectorAll("button")){' +
      'button.addEventListener("click",()=>{' +
      (broken ? 'const row=document.querySelector("tbody tr");' :
                'const row=button.closest("tr");') +
      'row.querySelector("[data-state]").textContent="archived";' +
      'document.querySelector("[role=status]").textContent="Archived";' +
      '});}</script>'
    );
    const table = page.getByRole("table", { name: "Training records" });
    const rowFor = id => table.getByRole("row").filter({
      has: page.getByRole("cell", { name: id, exact: true }),
    });
    async function snapshot() {
      const values = {};
      for (const id of ["R-A", "R-B"]) {
        assert.equal(await rowFor(id).count(), 1);
        values[id] = await rowFor(id).locator("[data-state]").textContent();
      }
      return values;
    }
    assert.deepEqual(await snapshot(), { "R-A": "active", "R-B": "active" });
    if (selector === "first") {
      // Deliberately weak: both buttons have the same accessible name.
      await table.getByRole("button", { name: "Archive", exact: true }).first().click();
    } else {
      const row = rowFor(target);
      assert.equal(await row.count(), 1);
      const action = row.getByRole("button", { name: "Archive", exact: true });
      assert.equal(await action.count(), 1);
      await action.click();
    }
    const toast = await page.getByRole("status").textContent();
    assert.equal(toast, "Archived");
    const actual = await snapshot();
    if (selector === "scoped") assert.deepEqual(actual, expected);
    return actual;
  } finally {
    await context.close();
  }
}

try {
  const ab = ["R-A", "R-B"], ba = ["R-B", "R-A"];
  assert.deepEqual(await scenario(ab, "first"), { "R-A": "archived", "R-B": "active" });
  assert.deepEqual(await scenario(ba, "first"), expected);
  console.log("Weak toast check: passes both orders; wrong row in A,B");

  assert.deepEqual(await scenario(ab, "scoped"), expected);
  assert.deepEqual(await scenario(ba, "scoped"), expected);
  console.log("Scoped ID plus both rows: passes both orders");

  // The deliberate defect archives the first row regardless of clicked button.
  await assert.rejects(() => scenario(ab, "scoped", true), { code: "ERR_ASSERTION" });
  assert.deepEqual(await scenario(ba, "scoped", true), expected);
  console.log("Broken handler: A,B detected; B,A hides defect");
  console.log("Local DOM fixture only; backend and database NOT RUN");
} finally {
  await browser.close();
}`;

const mockEvidenceBrowserLab = `import assert from "node:assert/strict";
import { createServer } from "node:http";
import { once } from "node:events";
import { chromium } from "playwright";

const item = { id: "N-1", note: "Camera" };
const html = '<!doctype html><html lang="en">' +
  '<label>Note <input id="note"></label><button id="save">Save note</button>' +
  '<p role="status">Ready</p><script>' +
  'document.getElementById("save").onclick=async()=>{' +
  'const note=document.getElementById("note").value;' +
  'const res=await fetch("/api/notes",{method:"POST",' +
  'headers:{"Content-Type":"application/json"},body:JSON.stringify({note})});' +
  'const out=await res.json();' +
  'document.querySelector("[role=status]").textContent=' +
  'res.status===201?"Saved "+out.id:"Not saved";};</script></html>';

function json(res, status, data) {
  res.writeHead(status, { "Content-Type": "application/json", "Cache-Control": "no-store" });
  res.end(JSON.stringify(data));
}

const executablePath = process.env.CHROMIUM_EXECUTABLE;
const browser = await chromium.launch(executablePath ? { executablePath } : {});

async function scenario(mode, expectedPosts, expectedMock, expectedRows) {
  const rows = [], posts = [], mocks = [];
  let reads = 0;
  const server = createServer(async (req, res) => {
    if (req.method === "GET" && req.url === "/") {
      res.writeHead(200, { "Content-Type": "text/html" });
      return res.end(html);
    }
    if (req.url === "/api/notes" && req.method === "POST") {
      const chunks = [];
      for await (const chunk of req) chunks.push(chunk);
      const body = JSON.parse(Buffer.concat(chunks).toString());
      posts.push(body);
      // The no-write server variant deliberately violates the storage contract.
      if (mode === "store") rows.push({ id: "N-1", note: body.note });
      return json(res, 201, { id: "N-1", note: body.note });
    }
    if (req.url === "/api/notes" && req.method === "GET") {
      reads++;
      return json(res, 200, rows);
    }
    res.writeHead(404).end();
  });

  let context;
  try {
    server.listen(0, "127.0.0.1");
    await once(server, "listening");
    const origin = "http://127.0.0.1:" + server.address().port;
    const endpoint = origin + "/api/notes";
    context = await browser.newContext({ serviceWorkers: "block" });
    const page = await context.newPage();
    if (mode === "mock") {
      await page.route(endpoint, async route => {
        if (route.request().method() !== "POST") return route.continue();
        mocks.push(route.request().postDataJSON());
        await route.fulfill({ status: 201, contentType: "application/json",
                              body: JSON.stringify(item) });
      });
    }
    await page.goto(origin);
    await page.getByRole("textbox", { name: "Note" }).fill("Camera");
    const responsePromise = page.waitForResponse(r =>
      r.url() === endpoint && r.request().method() === "POST");
    await page.getByRole("button", { name: "Save note" }).click();
    const reply = await responsePromise;
    assert.equal(reply.status(), 201);
    assert.deepEqual(await reply.json(), item);
    await page.getByText("Saved N-1", { exact: true }).waitFor();
    assert.equal(await page.getByRole("status").textContent(), "Saved N-1");

    // Independent read, outside the mocked browser page.
    const recovered = await fetch(endpoint, { signal: AbortSignal.timeout(5000) });
    assert.equal(recovered.status, 200);
    const actual = await recovered.json();
    assert.deepEqual(posts, expectedPosts, mode + " POST log");
    assert.deepEqual(mocks, expectedMock, mode + " mock log");
    assert.equal(reads, 1, mode + " GET log");
    assert.deepEqual(actual, expectedRows, mode + " independent read");
    assert.deepEqual(rows, expectedRows, mode + " stored rows");
    console.log(mode + ": UI Saved N-1, 201; POST=" + posts.length +
      ", mock=" + mocks.length + ", GET=" + reads + ", rows=" + actual.length);
  } finally {
    if (context) await context.close();
    server.closeAllConnections();
    await new Promise(resolve => server.close(resolve));
  }
}

try {
  await scenario("mock", [], [{ note: "Camera" }], []);
  await scenario("no-write", [{ note: "Camera" }], [], []);
  await scenario("store", [{ note: "Camera" }], [], [item]);
  console.log("Actual Chromium and loopback HTTP; memory only; production DB/API NOT RUN");
} finally {
  await browser.close();
}`;

export const topic46TestingJourneysHtml = `
<section id="topic-46-testing-journeys" class="topic-section">
  <div class="step-badge-group">
    <span class="stage-tag">الموضوع 46 · Testing</span>
    <span class="step-pill">تحقق من الرحلة ومستوى الدليل الذي جمعته</span>
  </div>
  <div class="step-header">
    <div class="step-title-wrap">
      <h2 class="step-title">Testing: اختبر نجاح الواجهة وفشلها ثم تكامل المنتج</h2>
      <div class="step-subtitle">ابدأ الفحوصات أثناء التنفيذ، وصنّف كل نتيجة بحسب الأنظمة التي شملها الاختبار فعليًا</div>
    </div>
  </div>

  <div class="callout info my-6">
    <div class="callout-header"><span class="callout-icon">🧪</span><span>الاختبار الكامل دليل بحدود تشغيله</span></div>
    <p class="leading-7">هذا الموضوع يكمل الربط في الموضوع 45. يختبر مشروع الطالب حسب متطلباته وعقده؛ لا يضيف Backend للموقع التعليمي. نجاح اختبار Frontend لا يثبت أن Backend أو قاعدة البيانات يعملان، ونجاح اختبار API وحده لا يثبت أن شاشة المتصفح أو رحلة المستخدم تعمل.</p>
  </div>

  <div class="content-block">
    <h3 class="text-xl font-black text-[var(--text-main)] mb-3">1. اختر نوع الاختبار قبل وصف ما يثبته</h3>
    <div class="overflow-x-auto my-4">
      <table class="min-w-full text-xs sm:text-sm border-collapse text-right">
        <thead><tr class="border-b border-[var(--border-color)] bg-[var(--bg-card-subtle)]"><th class="p-3">المستوى</th><th class="p-3">ما الذي يشغله؟</th><th class="p-3">ما الذي يثبته؟</th><th class="p-3">ما الذي لا يثبته وحده؟</th></tr></thead>
        <tbody class="divide-y divide-[var(--border-color)] text-[var(--text-muted)]">
          <tr><td class="p-3 font-bold">Unit / Component</td><td class="p-3">دالة أو مكون مع اعتماديات مضبوطة.</td><td class="p-3">سلوك الوحدة والواجهة المعزولة للمدخلات التي اختُبرت.</td><td class="p-3">أن API أو الخادم أو قاعدة البيانات حقيقية أو سليمة.</td></tr>
          <tr><td class="p-3 font-bold">Frontend integration</td><td class="p-3">المتصفح والواجهة مع API mock أو route interception.</td><td class="p-3">أن الواجهة تتعامل مع الردود المحددة وتعرض الحالات المتوقعة.</td><td class="p-3">أن endpoint الحقيقي نفّذ الطلب أو أن صلاحية المستخدم طُبقت في الخادم.</td></tr>
          <tr><td class="p-3 font-bold">API / backend integration</td><td class="p-3">route الخادم، الخدمات، المصادقة، وقاعدة اختبار معزولة.</td><td class="p-3">السلوك الذي شُغّل في مسار الخادم وبيانات الاختبار.</td><td class="p-3">أن شاشة المتصفح أو رحلة المستخدم تعمل.</td></tr>
          <tr><td class="p-3 font-bold">Full-Stack browser journey</td><td class="p-3">المتصفح، الواجهة، الخادم الحقيقي المخصص للاختبار، وقاعدة بيانات اختبار؛ الطلب المستهدف غير معترض بMock.</td><td class="p-3">الرحلة التي عبرت هذه المكونات ضمن الإعداد والتغطية المسجلين.</td><td class="p-3">المسارات والبيانات والمنصات التي لم يشملها الاختبار أو التشغيل الإنتاجي.</td></tr>
        </tbody>
      </table>
    </div>
    <p class="leading-8 text-[var(--text-muted)]">اختبار Playwright الذي يستخدم <code>page.route</code> لاستبدال رد API يختبر سلوك Frontend مع الرد المعطى. حتى لو فتح متصفحًا ونقر الأزرار فهو لا يصبح Full-Stack بمجرد تسميته E2E. أثبت نوعه بحدود بيئته وشبكته، لا باسم الملف أو الأداة.</p>
    ${copyableCode(frontendMockTest, 'نسخ مثال اختبار Frontend مع Mock', 'Playwright · الاختبار المعترض يثبت Frontend فقط')}
  </div>

  ${renderTestEvidenceChoice()}

  <section class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 sm:p-5" aria-labelledby="test-mock-evidence-proof">
    <h4 id="test-mock-evidence-proof" class="text-lg font-black">مختبر Playwright: ثلاث رسائل نجاح متطابقة. أي طلب وصل وحُفظ؟</h4>
    <p class="mt-2 leading-7">في شاشة حفظ ملاحظة تدريبية، قد يُرجع اختبار Frontend ردًا معترضًا 201 ويظهر «Saved N-1»، بينما مسار الخادم لم يصل إليه الطلب أصلًا. وقد يصل الطلب فعلًا ويُرجع الخادم 201، لكنه يفشل في تحقيق عقد التخزين. نحتاج إلى ثلاث ملاحظات مستقلة: ما ظهر في الواجهة والرد الذي قرأته، أثر الطلب في سجل الخادم، والبيانات المقروءة لاحقًا من مصدر غير معترض.</p>
    <p class="mt-2 leading-7">انسخ <bdi dir="ltr"><code>mock_evidence_lab.mjs</code></bdi> في مجلد تدريب مستقل مع Node.js 24 وPlaywright 1.64.1 ومتصفح Chromium متوافق (التثبيت الأول يحتاج إنترنت)، ثم شغّل <code dir="ltr">node mock_evidence_lab.mjs</code>. يمكن تحديد متصفح محلي عبر CHROMIUM_EXECUTABLE. ينشئ لكل حالة خادم HTTP مؤقتًا على 127.0.0.1 وسياق Chromium جديدًا ويغلقهما، ويمنع service workers في سياق التدريب. التطبيق صفحة HTML صغيرة وذاكرة محلية اصطناعية لعملية الخادم؛ لا قاعدة بيانات أو حسابات حقيقية أو اتصال خارجي.</p>
    ${copyableCode(mockEvidenceBrowserLab, 'نسخ مختبر دليل Mock والطلب الفعلي', 'JavaScript / Playwright · mock_evidence_lab.mjs')}
    <details class="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
      <summary class="min-h-[44px] cursor-pointer py-2 font-bold focus-visible:outline-2 focus-visible:outline-offset-2">اكشف ما يثبته كل تشغيل</summary>
      <ol class="mt-3 grid gap-2 text-sm leading-7">
        <li class="rounded-lg border border-[var(--border-color)] p-3"><strong>Mock للـPOST فقط:</strong> UI Saved N-1 ورد 201 والجسم الصحيح؛ الاعتراض واحد، وسجل POST على خادم التدريب صفر، وقراءة GET المستقلة فارغة. هذا نجاح واجهة مع استجابة مصطنعة، لا إثبات كتابة.</li>
        <li class="rounded-lg border border-[var(--border-color)] p-3"><strong>خادم حقيقي مصغّر مع عيب متعمّد:</strong> نفس الواجهة والرد 201؛ POST وصل مرة واحدة بجسمه الصحيح، ولا اعتراض. لكن GET المستقل يعيد []؛ بلغ الطلب الخادم ولم يحقق عقد التسجيل. لا تعتبر 201 دليل حفظ لمجرد أن الرد صدر من الخادم.</li>
        <li class="rounded-lg border border-[var(--border-color)] p-3"><strong>خادم التدريب الذي يسجّل:</strong> 201 والواجهة نفسها، POST=1 بلا Mock، وGET=1 يعيد N-1 مع Camera ويؤكد صف الذاكرة نفسه. هذا يثبت المسار المحلي لهذه العينة حتى ذاكرة الخادم، وليس قاعدة بيانات دائمة.</li>
      </ol>
      <p class="mt-3 leading-7">المقارنة تنجح إذا أعدنا إنتاج الاختلافات الثلاثة المتوقعة؛ لا تسم الحالة الثانية نجاح عقد التخزين. القراءة المستقلة خارج صفحة الاعتراض، وسجل الخادم يميّز POST عن GET.</p>
    </details>
    <p class="mt-3 leading-7">في <bdi dir="ltr"><code>docs/TEST_RESULTS.md</code></bdi> سجّل مصدر الرد، إعدادات الاعتراض وService Worker، وسجل الطلب الفعلي والمعرّف والقيم المقروءة من قاعدة اختبار معزولة إن تطلب المعيار حفظًا دائمًا. الواجهة ورمز الحالة وحدهما لا يثبتان الحفظ. هذه تجربة Chromium HTTP محلية تصل إلى ذاكرة خادم تعليمي، لا تثبت مصادقة أو ORM أو قاعدة بيانات أو استمرارًا بعد إعادة التشغيل أو مشروعك أو الإنتاج. سجّل كل طبقة لم تُختبر. <a href="https://playwright.dev/docs/mock" class="underline">Playwright: اعتراض طلبات API</a> · <a href="https://playwright.dev/docs/network#missing-network-events-and-service-workers" class="underline">Service Workers وأحداث الشبكة</a>.</p>
    ${testEvidenceChoiceReturn('test-mock-evidence-proof')}
    <!-- reader-example-return:test-mock-evidence-proof -->
  </section>

  <div class="content-block mt-8">
    <h3 class="text-xl font-black text-[var(--text-main)] mb-3">2. حوّل متطلباتك إلى رحلة نجاح ورحلة فشل</h3>
    <p class="leading-8 text-[var(--text-muted)]">ابدأ بمعيار قبول من PRD/SRS وبالمسار الفعلي في <code>docs/API_CONTRACTS.md</code>. جهّز بيانات اختبار معلومة، واستخدم حسابات أدوار معتمدة وفق <code>docs/PERMISSIONS_MATRIX.md</code>. اجعل شرط النجاح والفشل قابلًا للتحقق، بما في ذلك حالة الواجهة وحالة الخادم أو قاعدة الاختبار حين يتطلب ادعاؤك ذلك.</p>
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-4 my-5">
      <div class="rounded-xl border border-emerald-300 bg-emerald-50/60 dark:bg-emerald-950/20 p-4">
        <h4 class="font-bold text-[var(--text-main)]">رحلة نجاح BorrowHub الإرشادية</h4>
        <ol class="list-decimal list-inside mt-2 space-y-2 text-sm leading-7 text-[var(--text-muted)]">
          <li>أنشئ بيانات اختبار معروفة فيها معدة متاحة ومستخدم يملك دور تقديم الطلب.</li>
          <li>سجّل الدخول بالآلية التي يحددها العقد، ثم أرسل طلب الإعارة إلى <code dir="ltr">POST /api/v1/loans</code> دون اعتراض هذا الطلب بMock.</li>
          <li>تحقق من استجابة <code dir="ltr">201 Created</code> لإنشاء طلب الإعارة وفق عقد BorrowHub، ومن عرض النتيجة في الواجهة، ومن أثرها المتوقع في قاعدة اختبار معزولة.</li>
        </ol>
        <p class="mt-2 text-xs leading-6 text-[var(--text-muted)]">المسار وحالة BorrowHub مثالان تعليميان مستمدان من المادة السابقة؛ لا تنفذهما كما هما لمشروع آخر.</p>
      </div>
      <div class="rounded-xl border border-amber-300 bg-amber-50/60 dark:bg-amber-950/20 p-4">
        <h4 class="font-bold text-[var(--text-main)]">رحلة فشل BorrowHub الإرشادية</h4>
        <ol class="list-decimal list-inside mt-2 space-y-2 text-sm leading-7 text-[var(--text-muted)]">
          <li>جهّز حالة تعارض موثقة، مثل نفاد الكمية قبل إتمام الطلب، مع تثبيت بيانات البداية.</li>
          <li>نفّذ الطلب الحقيقي وتحقق من <code dir="ltr">409 Conflict</code> لحالة نفاد الكمية وفق عقد BorrowHub، ومن جسم الخطأ كما هو موثق، دون افتراض envelope آخر.</li>
          <li>تحقق من رسالة الواجهة، وبقاء المدخلات المناسبة، وعدم إنشاء طلب أو تغيير مخزون غير صحيح في قاعدة الاختبار.</li>
        </ol>
        <p class="mt-2 text-xs leading-6 text-[var(--text-muted)]">المتطلبات وحالة التوفر ورمز التعارض يجب أن تتطابق مع عقد BorrowHub المنشور والمختار؛ قراءة هذه الخطوات ليست تنفيذًا لها.</p>
      </div>
    </div>
    <p class="leading-8 text-[var(--text-muted)]">أضف اختبارات منفصلة لـ <code>401</code> عند انتهاء الجلسة و<code>403</code> عند رفض الصلاحية إذا كانت هذه الحالات في عقد مشروعك. تحقق من أن الفشل لا ينشئ سجلًا أو يغير حالة مورد، وأن الواجهة لا تتعامل معه على أنه نجاح. استخدم قاعدة بيانات اختبار منفصلة، ولا توجه الاختبارات إلى بيانات الإنتاج.</p>
  </div>

  <div class="content-block mt-8" role="region" aria-labelledby="test-proof-practice">
    <h3 id="test-proof-practice" class="text-xl font-black mb-3">تمرين قصير: ماذا يثبت هذا الفحص؟</h3>
    <p class="leading-8">هذه حالات افتراضية من <a href="/learn/frontend-backend-integration" class="underline">مثال فقدان الرد بعد طلب الإعارة</a>. قبل كشف الإجابة، حدّد ما الذي شغّله كل اختبار، وما الادعاء الذي تستطيع كتابته بأمان في التقرير.</p>
    <div class="grid gap-3 my-4">
      <details class="rounded-xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-4">
        <summary class="cursor-pointer font-bold leading-7 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">
          الحالة أ: اعترض المتصفح الطلب قبل وصوله للخادم. ماذا أثبت؟
        </summary>
        <div class="mt-3 space-y-2 leading-8">
          <p>الفحص يحاكي انقطاع الاتصال ويتحقق من أن الواجهة تعرض «لم نتأكد من تسجيل طلبك بعد»، وتحافظ على الحقول، ولا ترسل الطلب ثانية تلقائيًا.</p>
          <p><strong>الدليل: سلوك الواجهة مع محاكاة.</strong> إذا نجحت التأكيدات، سجّل اختبار الواجهة نفسه. لا تستنتج أن الخادم رفض الطلب أو سجّله. إذا لم تُشغّل اختبارًا بخادم وقاعدة اختبار، فنتيجته <bdi dir="ltr">Not Run</bdi>.</p>
        </div>
      </details>
      <details class="rounded-xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-4">
        <summary class="cursor-pointer font-bold leading-7 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">
          الحالة ب: نفّذ الخادم الكتابة لكن الرد لم يصل. ماذا نتحقق منه؟
        </summary>
        <div class="mt-3 space-y-2 leading-8">
          <p>مرّر الطلب الأول إلى خادم اختبار حقيقي بقاعدة معزولة. بعد وصول رد الخادم لوسيط الاختبار، امنع وصوله إلى المتصفح؛ لا تستبدل معالجة الخادم برد تمثيلي. افحص رسالة الواجهة وعدد طلبات الكتابة، ثم اقرأ السجل الحقيقي عبر مسار موثق.</p>
          <p><strong>دليل هذه الرحلة فقط:</strong> تتأكد من بقاء سجل تجريبي واحد وعدم إرسال طلب كتابة ثانٍ، ثم تعرض الواجهة نتيجة القراءة. سجّل البيئة وطريقة قطع الرد والتأكيدات الفعلية. لا تسجّل النتيجة كاختبار إنتاج أو تغطية لكل حالات الانقطاع.</p>
        </div>
      </details>
    </div>
    <p class="text-sm leading-7">جرّب تدوين النتيجة في سطر: مصدر الطلب والبيانات → التأكيد الذي تحققت منه → ما لم تختبره.</p>
  </div>

  <div class="content-block mt-8">
    <h3 class="text-xl font-black text-[var(--text-main)] mb-3">3. اكتب تقريرًا يبيّن ما شملته النتيجة</h3>
    <ul class="list-disc list-inside space-y-2 text-sm sm:text-base leading-7 text-[var(--text-muted)] pr-4 mt-3">
      <li>سجّل كل معيار وطبقة الاختبار، والأمر أو الرابط الذي شُغّل، والبيئة وإصدار commit، ومصدر API والبيانات، والنتيجة الفعلية.</li>
      <li>اكتب <strong>Passed</strong> فقط إذا نُفذ الاختبار واكتملت تأكيداته؛ اكتب <strong>Failed</strong> عند تنفيذ الاختبار وفشل تأكيد؛ اكتب <strong>Not Run</strong> إذا لم يعمل أصلًا أو لم تتوفر خدمته أو دليله.</li>
      <li>افصل نتائج Frontend mock عن API وFull-Stack في التقرير. لا تجمعها في علامة نجاح واحدة، ولا تسمِّ فحص TypeScript أو build أو الواجهة المتصلة بMock اختبارًا للمنتج كاملًا.</li>
      <li>إذا كان الخادم أو قاعدة الاختبار غير متاحين، سجّل فحص Frontend كما حدث، واجعل رحلة Full-Stack <strong dir="ltr">Not Run</strong> مع السبب والخطوة اللازمة لتشغيلها.</li>
      <li>احفظ أدلة لا تحتوي أسرارًا أو بيانات أشخاص: نتيجة assertion، سجلات منقحة، معرفات fixtures، ومرجع البيئة. لا تضع tokens أو كلمات مرور في التقرير.</li>
    </ul>
    <div class="callout warning my-6">
      <div class="callout-header"><span class="callout-icon">🚦</span><span>لا ترفع مستوى الدليل بالاستنتاج</span></div>
      <p class="leading-7">اختبار واجهة ناجح مع رد API مصطنع يعني أن الواجهة تعاملت مع هذا الرد. لا يثبت أن المسار موجود أو أن الصلاحية أو قاعدة البيانات تعمل. حتى Full-Stack Passed يخص الرحلات والبيانات والإعداد المسجل فقط؛ لا يعني تغطية كل خصائص المنتج أو نجاح النشر.</p>
    </div>
  </div>

  <div class="content-block mt-8">
    <h3 class="text-xl font-black text-[var(--text-main)] mb-3">4. ترتيب التطبيق على مشروعك</h3>
    <ol class="list-decimal list-inside space-y-2 text-sm sm:text-base leading-7 text-[var(--text-muted)] pr-4 mt-3">
      <li>اكتب في <code>docs/INTEGRATION_TEST_PLAN.md</code> رحلتي نجاح وفشل مأخوذتين من متطلبات مشروعك، وحدد API الحقيقي وبيئة قاعدة الاختبار.</li>
      <li>ابدأ باختبار وحدة أو مكون ثم فحص Frontend مع ردود اختبار معلومة؛ وسم هذا الدليل Frontend عندما يعترض الاختبار API.</li>
      <li>اكتب اختبارات route والخدمات والصلاحيات على الخادم باستخدام قاعدة اختبار معزولة وبيانات معلومة، ثم تحقق من التراجع عن التغييرات عند الفشل حيث ينطبق.</li>
      <li>شغّل رحلة المتصفح بعد تشغيل الواجهة والخادم الحقيقيين للاختبار. لا تعترض الطلب المستهدف، وتأكد من العنوان والاستجابة والأثر المتوقع.</li>
      <li>أنشئ <code>docs/TEST_RESULTS.md</code> بنتائج Passed / Failed / Not Run، أصلح الفشل المؤثر، ثم أعد الاختبار ووثّق تشغيله الجديد.</li>
    </ol>
  </div>

  <section aria-labelledby="test-results-example" class="content-block my-8 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-4 sm:p-5">
    <h3 id="test-results-example" class="text-lg font-black">مثال: العملية انرفضت، هل الاختبار فشل؟</h3>
    <p class="mt-2 text-sm leading-7">مثال توضيحي من BorrowHub، مش نتيجة تشغيل: متوقّع أن يرفض الخادم طلب إعارة معدّة غير متاحة، وألّا يُنشئ سجل إعارة. النتيجة اللي بتكتبها تعتمد على شو شغّلت وشو شفت.</p>
    <ul class="mt-3 space-y-2 text-sm leading-7">
      <li><strong dir="ltr">Passed (API)</strong>: جرّبت الخادم على قاعدة اختبار، ورجع الرفض المتوقع وما انضاف سجل.</li>
      <li><strong dir="ltr">Failed (API)</strong>: رجع الرفض المتوقع، بس انضاف سجل. سجّل الفرق ودليله؛ سبب المشكلة لسه غير معروف.</li>
      <li><strong dir="ltr">Not Run (Full-Stack)</strong>: شفت رسالة الرفض بالواجهة مع Mock، لكن رحلة المتصفح مع الخادم ما انشغّلت. اكتب نتيجة الواجهة في بطاقة ثانية.</li>
    </ul>
    <p class="mt-3 text-sm leading-7"><a class="font-bold underline" href="/templates#starter-test-results">افتح مسودة نتائج الاختبارات (docs/TEST_RESULTS.md)</a> عند الاتصال، وانسخ بطاقة واحدة لكل حالة جرّبتها أو لسه بدك تشغّلها.</p>
  </section>

  <section class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-4 sm:p-5" aria-labelledby="test-rejection-snapshot-proof">
    <h4 id="test-rejection-snapshot-proof" class="text-lg font-black">مختبر الاختبار: نفس الرد ونفس العدد، بس سجل تغيّر</h4>
    <p class="mt-2 leading-7">تخيّل قاعدة تدريب فيها سجلان معتمدان: <bdi dir="ltr"><code>L-01 / CAMERA</code></bdi> و<bdi dir="ltr"><code>L-02 / MIC</code></bdi>. العقد الافتراضي لرفض طلب جديد يشترط نتيجة 409 وجسم <code dir="ltr">unavailable</code> وبقاء السجلين كما هما. في تنفيذ فيه خطأ، يُرجع الرفض نفسه لكن يغيّر حالة السجل الآخر L-02 إلى cancelled. عدد الصفوف ما تغيّر. هل فحص رمز الرد والعدد يكشفه؟</p>
    <p class="mt-2 leading-7"><strong>جرّب:</strong> انسخ المقطع كاملًا لملف جديد <bdi dir="ltr"><code>rejection_snapshot_lab.py</code></bdi> وشغّله بـ <bdi dir="ltr"><code>python rejection_snapshot_lab.py</code></bdi> دون الخيار <code dir="ltr">-O</code> (Python 3.11+). كل حالة تحصل على قاعدة SQLite جديدة في الذاكرة وتُغلق بعدها. الدالتان تعيدان زوج رمز/جسم تمثيليًا فقط، وليستا endpoint فعليًا. لا تستخدم إعدادات مشروعك أو قاعدة الإنتاج. إذا عطّل Python فحوص assert بخيار -O أو متغير PYTHONOPTIMIZE، يتوقف الملف قبل تشغيل العينة ويطبع أن الفحوص لم تُنفّذ. لا تسجّل نجاحًا لفحص العينة؛ وحتى نجاح العينة لا يثبت اختبار مشروعك. لاحظ أن تعطيل التأكيدات في هذه العينة قد يجعل حالة الصف المتغيّر تطبع Passed بدل Failed.</p>
    ${copyableCode(rejectionSnapshotLab, 'نسخ مختبر فحص الصفوف قبل وبعد', 'Python · rejection_snapshot_lab.py · SQLite في الذاكرة')}
    <details class="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
      <summary class="min-h-[44px] cursor-pointer py-2 font-bold">قارن الاختبار الضعيف مع فحص الصفوف الكامل</summary>
      <div class="mt-3 grid gap-2 sm:grid-cols-2 text-sm leading-7">
        <div class="rounded-lg border border-[var(--border-color)] p-3"><strong dir="ltr">correct / count: Passed</strong><p>الرفض متوقع والعدد 2.</p></div>
        <div class="rounded-lg border border-[var(--border-color)] p-3"><strong dir="ltr">bug / count: Passed</strong><p>الاختبار الضعيف نجح رغم الخلل؛ لم يراقب الحالة.</p></div>
        <div class="rounded-lg border border-[var(--border-color)] p-3"><strong dir="ltr">correct / rows: Passed</strong><p>الرد والعدد والمعرّفات والقيم الثلاثة لكل صف بقيت كما هي.</p></div>
        <div class="rounded-lg border border-[var(--border-color)] p-3"><strong dir="ltr">bug / rows: Failed</strong><p>فحص القيم اكتشف أن سجلًا سابقًا تغيّر رغم بقاء العدد.</p></div>
      </div>
      <p class="mt-2 text-sm leading-7">هذه أربع نتائج متوقعة قبل التشغيل، ويطبع الفحص الذي يكتشف الخلل الصفوف قبل وبعد لتعرف أين اختلفت. في المختبر ننتظر فشل الفحص الرابع عمدًا لإثبات أنه يكتشف العيب المصطنع؛ ظهور Failed لا يعني أن سكربت التدريب نفسه تعطل. في تقرير مشروعك الحقيقي لا تتجاهل فشل التأكيد أو تعتبره قبولًا للميزة.</p>
    </details>
    <p class="mt-3 leading-7"><strong>طبّق على مشروعك:</strong> حدّد حسب المتطلب أي صفوف وحقول وعلاقات يجب أن تبقى ثابتة عند الرفض، وقارن قيمها قبل الطلب وبعده بترتيب مفاتيح محدد من قاعدة اختبار معزولة. راقب أيضًا التغيير المسموح مثل سجل تدقيق إذا نص عليه العقد، لا تشترط تجميد كل جداول النظام عشوائيًا. هذه التجربة تثبت مقارنة صفوف SQLite في أربع حالات متسلسلة لدالة تدريبية، لا تختبر HTTP أو المتصفح أو صلاحيات المشروع أو الآثار خارج الجدول. توثيق الاختبار الذي مرّ على الرد والعدد وحدهما لا يكفي لإثبات عدم التغيير.</p>
    ${testEvidenceChoiceReturn('test-rejection-snapshot-proof')}
    <!-- reader-example-return:test-rejection-snapshot-proof -->
  </section>

  <section class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 sm:p-5" aria-labelledby="test-fixture-isolation-proof">
    <h4 id="test-fixture-isolation-proof" class="text-lg font-black">مختبر: الاختبار بنجح مع المجموعة، وبيفشل لوحده</h4>
    <p class="mt-2 leading-7">في عقد تدريبي بسيط: إنشاء المعرّف الجديد يرجع created، وتكرار المعرّف الموجود يرجع duplicate ولا يضيف سجلًا. لو اختبار الرفض يعتمد على سجل خلّفه اختبار الإنشاء، فالنتيجة مرتبطة بترتيب التشغيل بدل شروط الحالة. دالة الحجز نفسها لا تتغير في المقارنة.</p>
    <p class="mt-2 leading-7">قبل التشغيل، توقّع نتيجة كل مجموعة عندما تبدأ بمخزن تدريب فارغ: الإنشاء ثم التكرار، التكرار ثم الإنشاء، والتكرار وحده. النسخة الأولى تشارك مجموعة سجلات بين الاختبارات، والثانية تبني بيانات البداية الخاصة بكل اختبار باستخدام <code dir="ltr">setUp</code>، وتجهّز السجل المطلوب داخل اختبار التكرار.</p>
    <p class="mt-2 leading-7">نضيف حالة دورة حياة منفصلة: التهيئة قد تفشل بعد إنشاء مورد وقبل تشغيل جسم الاختبار نفسه. في <bdi dir="ltr">unittest</bdi> لا تُستدعى tearDown إذا فشل setUp، ولذلك نسجّل التنظيف الخاص بكل مورد فور نجاح إنشائه باستخدام <bdi dir="ltr"><code>addCleanup</code></bdi> بدل الاعتماد على وصول الاختبار للنهاية. سجّل موارد A وB الاصطناعية في مجموعة بالذاكرة؛ لا ملفات ولا قاعدة خارجية.</p>
    <p class="mt-2 leading-7">انسخ الكود إلى ملف جديد <bdi dir="ltr"><code>test_isolation_lab.py</code></bdi> وشغّله بـ <bdi dir="ltr"><code>python test_isolation_lab.py</code></bdi> (Python 3.11+، دون <code dir="ltr">-O</code>). يستخدم unittest ومجموعات اصطناعية في الذاكرة فقط؛ لا يمس قاعدة بيانات مشروعك ولا يحذف منها أي شيء.</p>
    <p class="mt-2 text-sm leading-7"><strong>قبل التشغيل:</strong> إذا كانت تأكيدات Python معطّلة بسبب <bdi dir="ltr"><code>-O</code></bdi> أو <bdi dir="ltr"><code>PYTHONOPTIMIZE</code></bdi> يتوقف الكود قبل التجربة. رسالة <bdi dir="ltr"><code>Checks not run</code></bdi> تعني «لم يُنفّذ»، لا نجاحًا.</p>
    ${copyableCode(testIsolationLab, 'نسخ مختبر استقلال الاختبارات', 'Python · test_isolation_lab.py · unittest')}
    <details class="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
      <summary class="min-h-[44px] cursor-pointer py-2 font-bold focus-visible:outline-2">اكشف نتائج الترتيب ودورة حياة التنظيف</summary>
      <div class="mt-3 grid gap-2 sm:grid-cols-2 text-sm leading-7">
        <div class="min-w-0 rounded-lg border border-[var(--border-color)] p-3"><strong>بيانات مشتركة بين الاختبارات</strong><ul class="mt-2 space-y-1 list-disc ps-5"><li>الترتيب الأول: نجح 2/2.</li><li>الترتيب المعكوس: فشل 2/2؛ اختبار التكرار أنشأ السجل بدل الرفض، ثم رآه اختبار الإنشاء موجودًا.</li><li>التكرار وحده: فشل 1/1.</li></ul></div>
        <div class="min-w-0 rounded-lg border border-[var(--border-color)] p-3"><strong>تهيئة مستقلة لكل اختبار</strong><ul class="mt-2 space-y-1 list-disc ps-5"><li>الترتيب الأول: نجح 2/2.</li><li>الترتيب المعكوس: نجح 2/2.</li><li>التكرار وحده: نجح 1/1، ويقارن السجلات قبل وبعد.</li></ul></div>
      </div>
      <div class="mt-3 rounded-lg border border-[var(--border-color)] p-3 text-sm leading-7">
        <strong>ثلاث حالات تنظيف مستقلة</strong>
        <ul class="mt-2 list-disc space-y-2 ps-5">
          <li>setUp فتح A ثم فشل تجهيز B قبل إنشائه. runner يسجّل ran=1 وerror=1، لكن جسم الحالة لم يبدأ (body=0)؛ tearDown لم تُستدعَ، فبقي A مع المورد غير التابع KEEP.</li>
          <li>نفس خطأ التهيئة مع تسجيل addCleanup بعد فتح A: الجسم ما زال لم يبدأ، والخطأ ما زال موجودًا، لكن cleanup-A نُفّذت وبقي KEEP وحده. لم نجرِ تنظيفًا لـB لأنه لم يُنشأ.</li>
          <li>تهيئة ناجحة فتحت A ثم B، وفشل تأكيد جسم الاختبار عمدًا. تُستدعى tearDown، ثم التنظيف المسجّل بالترتيب العكسي B ثم A؛ يبقى KEEP. النتيجة failure=1 لا error=1، وbody=1. تنظيف الموارد ليس نجاح اختبار العقد.</li>
        </ul>
      </div>
      <p class="mt-3 leading-7">يطبع runner أسماء الاختبارات الفاشلة وعدد المنفذة. علامة <bdi dir="ltr"><code>fixture comparison: OK</code></bdi> تعني أننا أعدنا إنتاج اعتماد الترتيب وأثبتنا الفرق المتوقع بين النسختين، لا أن كل اختبار في النسخة الأولى نجح. كذلك نظافة المورد بعد فشل التجهيز لا تعني أن شرط الحالة قد فُحص.</p>
    </details>
    <p class="mt-3 leading-7"><strong>طبّق على مشروعك:</strong> في <bdi dir="ltr"><code>docs/TEST_RESULTS.md</code></bdi> سجّل تشغيل الحالة منفردة ومع المجموعة وترتيبها، وشروط البداية الفعلية وكيف عزلت بيانات الاختبار. سجّل نجاح أو فشل التجهيز، وهل بدأ جسم الحالة، وما نُظّف وما بقي. احصر التنظيف في الموارد التي أنشأتها الحالة المعزولة، ولا تمسح مخزن مشروعك لإصلاح الاختبارات. لو فشلت حالة، احتفظ بنتيجتها ولا تعتبر إعادة التشغيل وحدها إصلاحًا. جرّب fixture مستقلًا في بيئة اختبار مأذونة بدل فرض ترتيب دائم. هذه العينة تختبر دالة ومجموعة في الذاكرة بتشغيل متسلسل؛ لا تثبت عزل قاعدة بيانات أو اختبارات متوازية أو Full-Stack حقيقي.</p>
    ${testEvidenceChoiceReturn('test-fixture-isolation-proof')}
    <!-- reader-example-return:test-fixture-isolation-proof -->
  </section>

  <section class="my-6 min-w-0 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 sm:p-5" aria-labelledby="test-mock-lookup-contract-proof">
    <h4 id="test-mock-lookup-contract-proof" class="text-lg font-black">مختبر Python: هل الـ Mock استبدل التبعية المقصودة، وهل وصلها الطلب الصحيح؟</h4>
    <p class="mt-2 leading-7">نفترض في تدريب BorrowHub أن notify تستدعي موصل تنبيه لمعرّف طلب ومستلم معتمدين مسبقًا في بيانات العينة. الموصل هنا دالة وهمية تُضيف زوجًا إلى قائمة Python، لا ترسل رسالة. ربطنا send عند تعريف الوحدة مسبقًا كما قد يحصل مع from module import name. إذا استبدلنا موصل gateway.send لاحقًا ولم نستبدل الاسم الذي تقرؤه notify، قد يستمر تنفيذ الموصل الأصلي.</p>
    <p class="mt-2 leading-7">توقّع أولًا أي دالة تُستدعى، ثم سجّل عدد الاستدعاءات ومعاملاتها. حتى لو استُدعي الـMock مرة واحدة، هذا لا يثبت أن المعرّف أو المستلم صحيح. <bdi dir="ltr"><code>autospec=True</code></bdi> يضبط توقيع الدالة لكن لا يثبت قاعدة العمل أو إذن الإرسال.</p>
    <p class="mt-2 leading-7">انسخ <bdi dir="ltr"><code>mock_lookup_contract_lab.py</code></bdi> وشغّل <bdi dir="ltr"><code>python mock_lookup_contract_lab.py</code></bdi> باستخدام Python 3.11+ ومكتبة unittest.mock القياسية فقط في ملف تدريب مستقل. كل الهويات وهمية ولا يوجد شبكة أو ملف أو قاعدة بيانات أو إرسال حقيقي. لا تستخدم موصل إنتاج للتأكد من الاستبدال. إذا عطّلت التأكيدات بـ -O أو PYTHONOPTIMIZE يتوقف المثال قبل التجربة، وChecks not run تعني «لم يُنفّذ»، لا نجاحًا. مثال كامل للنسخ، لا تنزيل مستقل.</p>
    <div class="code-container my-3" dir="ltr">
      <div class="code-header"><span class="code-lang">Python · unittest.mock · mock_lookup_contract_lab.py</span><button type="button" class="copy-btn" aria-label="نسخ مختبر نطاق Mock والاستدعاء">نسخ الكود</button></div>
      <pre class="code-content"><code>if not __debug__:
    raise SystemExit("Checks not run: disable -O and unset PYTHONOPTIMIZE, then rerun.")

from unittest.mock import call, patch

effects = []

class TrainingGateway:
    def send(self, *, request_id, recipient):
        effects.append((request_id, recipient))
        return "local receipt"

gateway = TrainingGateway()
# Like a module that has already imported or bound the dependency.
send = gateway.send

def notify(row):
    return send(request_id=row["id"], recipient=row["recipient"])

row = {"id": "R-1", "recipient": "fixture-owner"}
with patch.object(gateway, "send", return_value="mocked") as wrong:
    result = notify(row)
    assert result == "local receipt"
    assert wrong.call_count == 0
    assert effects == [("R-1", "fixture-owner")]
print("wrong target: mock calls=0, local adapter called once")

effects.clear()
with patch(__name__ + ".send", autospec=True, return_value="mocked") as correct:
    result = notify(row)
    assert result == "mocked"
    correct.assert_called_once_with(request_id="R-1", recipient="fixture-owner")
    assert correct.call_args_list == [call(request_id="R-1", recipient="fixture-owner")]
    assert effects == []
print("lookup target: exact call recorded, local adapter not called")

with patch(__name__ + ".send", autospec=True, return_value="mocked") as wrong_payload:
    # A wrong recipient still satisfies the Python function signature.
    result = notify({"id": "R-1", "recipient": "fixture-other"})
    assert result == "mocked"
    wrong_payload.assert_called_once()
    assert wrong_payload.call_args_list == [call(request_id="R-1", recipient="fixture-other")]
    weak_detected = False
    try:
        wrong_payload.assert_called_once_with(request_id="R-1", recipient="fixture-owner")
    except AssertionError:
        weak_detected = True
    assert weak_detected and effects == []
print("wrong recipient: one call passes; exact expected call fails")

# A plain mock accepts a call that the real signature cannot accept.
with patch(__name__ + ".send", return_value="mocked") as loose:
    result = send("R-1")
    assert result == "mocked" and loose.call_args_list == [call("R-1")]
with patch(__name__ + ".send", autospec=True) as strict:
    rejected = False
    try:
        send("R-1")
    except TypeError:
        rejected = True
    assert rejected and strict.call_count == 0
assert effects == []
print("loose mock accepts invalid signature; autospec rejects before recording")

# The patch is scoped to its context, not a permanent adapter replacement.
restored = notify(row)
assert restored == "local receipt" and effects == [("R-1", "fixture-owner")]
print("patch exited: original synthetic adapter restored")
print("Mock fixture only; no real messages, network, database or authorization tested")</code></pre>
    </div>
    <details class="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
      <summary class="min-h-[44px] cursor-pointer py-2 font-bold focus-visible:outline-2 focus-visible:outline-offset-2">اكشف موضع الاستبدال والمعاملات المرصودة</summary>
      <ul class="mt-2 list-disc ps-5 space-y-2 text-sm leading-7">
        <li>الاستبدال على gateway.send لا يغيّر المرجع send المرتبط مسبقًا؛ عدد استدعاءات Mock صفر، لكن القائمة الاصطناعية تحتوي أثر الموصل الأصلي R-1 مع fixture-owner. patch يجب أن يطابق اسم البحث عند الاستدعاء.</li>
        <li>الاستبدال على الاسم send في الوحدة التي تستعمله يجعل notify تستقبل mocked؛ نسجّل الاستدعاء نفسه ومعاملاته الدقيقة مرة واحدة، وقائمة الأثر الأصلي فارغة.</li>
        <li>في حالة المستلم الخاطئ fixture-other، assert_called_once يمر رغم خطأ المعنى، بينما assert_called_once_with يفشل عن قصد. صرامة التوقيع لم تكتشف قاعدة المستلم.</li>
        <li>Mock عادي يقبل معاملًا موضعيًا غير مسموح في التوقيع الأصلي، أما autospec فيرفضه بـTypeError قبل تسجيل الاستدعاء. خروج سياق patch يعيد الموصل التدريبي الأصلي؛ نثبت ذلك بأثر محلي واحد بعد الخروج.</li>
      </ul>
    </details>
    <p class="mt-3 leading-7">في docs/TEST_RESULTS.md اذكر التبعية التي عُزلت، مكان البحث عن اسمها، الدليل على عدم استدعاء الموصل الأصلي في بيئة تدريبية آمنة، والمعاملات المحددة من العقد. لا تستخدم patch لتجاوز مسار تفويض أو ادعاء وصول تنبيه، ولا تعدّل توقيع المنتج ليوافق mock مريحًا. هذه عينة وحدة في الذاكرة، لا تثبت أدوارًا أو إرسالًا أو تكامل HTTP أو قاعدة فعلية. <a href="#test-mock-evidence-proof" class="inline-flex min-h-[44px] items-center font-bold underline">راجع دليل Mock في المتصفح وأثر الطلب</a>.</p>
    ${testEvidenceChoiceReturn('test-mock-lookup-contract-proof')}
    <!-- reader-example-return:test-mock-lookup-contract-proof -->
  </section>

  <section class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 sm:p-5" aria-labelledby="test-assertion-strength-proof">
    <h4 id="test-assertion-strength-proof" class="text-lg font-black">مختبر: كل السطر اشتغل، بس هل الاختبار بيكشف العطل؟</h4>
    <p class="mt-2 leading-7">نفترض دالّة تدريبية تختار شارة واجب: <bdi dir="ltr">False</bdi> يرجع active و<bdi dir="ltr">True</bdi> يرجع archived. النسخة المعطوبة ترجع active دائمًا. تشغيل سطر الدالة شيء، وتجربة المدخلين شيء ثاني، والتأكد من الناتج الصحيح لكل مدخل شيء ثالث.</p>
    <p class="mt-2 leading-7"><strong>توقّع:</strong> لو شغّلنا المدخلين وتأكدنا فقط إن الناتج واحد من النصين المسموحين، هل الفحص يكشف النسخة المعطوبة؟</p>
    <p class="mt-2 leading-7">انسخ المثال الإضافي باسم <bdi dir="ltr">test_strength_lab.py</bdi> وشغّله بـ Python 3.11+ دون <code dir="ltr">-O</code>. نستخدم unittest الحقيقي وتتبع <bdi dir="ltr">sys.settrace</bdi> لرصد سطر جسم الدالة المحددة فقط. نسختا الدالة ثابتتان وبياناتهما اصطناعية؛ ما بنعدّل كود مشروعك أو تقريره.</p>
    <p class="mt-2 text-sm leading-7"><strong>قبل التشغيل:</strong> إذا كانت تأكيدات Python معطّلة بسبب <bdi dir="ltr"><code>-O</code></bdi> أو <bdi dir="ltr"><code>PYTHONOPTIMIZE</code></bdi> يتوقف الكود قبل التجربة. رسالة <bdi dir="ltr"><code>Checks not run</code></bdi> تعني «لم يُنفّذ»، لا نجاحًا.</p>
    ${copyableCode(testStrengthLab, 'نسخ مختبر قوة تأكيد الاختبار', 'Python · test_strength_lab.py · unittest')}
    <details class="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
      <summary class="min-h-[44px] cursor-pointer py-2 font-bold">قارن الفحوص الثلاثة على التنفيذ السليم والمعطوب</summary>
      <ol class="mt-2 list-decimal list-inside space-y-2 text-sm leading-7">
        <li>مدخل واحد وفحص دقيق <bdi dir="ltr">one-input</bdi>: كلا التنفيذين ينجح 1/1 لأننا فحصنا False فقط. رصدنا سطر الجسم الوحيد في كليهما.</li>
        <li>مدخلان وفحص ضعيف <bdi dir="ltr">weak-two-inputs</bdi>: كلاهما ينجح 2/2 رغم أن النسخة المعطوبة ترجع active عند True؛ مجرد عضوية الناتج في قائمة القيم المسموحة لا يكفي.</li>
        <li>مدخلان وفحص ناتج دقيق <bdi dir="ltr">exact-two-inputs</bdi>: التنفيذ السليم ينجح 2/2، والمعطوب يفشل عند True (1 من 2). ما زال سطر الجسم مرصودًا 1/1 في كل تشغيل.</li>
      </ol>
      <p class="mt-2 leading-7">السكربت يتوقع فشلًا محددًا في النسخة المعطوبة ويتحقق منه؛ انتهاء سكربت المختبر بنجاح لا يلغي ذلك الفشل. <bdi dir="ltr">body-lines=1/1</bdi> هنا عدّ لسطر جسم الدالة المقصود فقط، وليس تقرير تغطية أداة لكل الفروع أو المشروع. اختبار المدخلين لا يعوض غياب تأكيد النتيجة الصحيحة.</p>
    </details>
    <p class="mt-2 leading-7">في <bdi dir="ltr">docs/TEST_RESULTS.md</bdi> اربط كل مدخل بالنتيجة المطلوبة من العقد، وسجّل المتوقع والفعلي والفرق. في نسخة تدريب معزولة فقط، جرّب عيبًا معروفًا وتأكد أن فحصك يكشفه ثم أعد الفحص على النسخة الصحيحة. المثال يثبت قوة الفحص لهذا العيب المحدد فقط؛ لا يثبت تغطية المشروع أو عمل الأرشفة في التطبيق أو قاعدة البيانات أو الصلاحيات. <a href="/learn/production/15#qa-proof-line-coverage" class="inline-flex min-h-[44px] items-center underline">راجع مثال تغطية السطر في المحاضرة 15</a>.</p>
    ${testEvidenceChoiceReturn('test-assertion-strength-proof')}
    <!-- reader-example-return:test-assertion-strength-proof -->
  </section>

  <section class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-4 sm:p-5" aria-labelledby="test-row-identity-proof">
    <h4 id="test-row-identity-proof" class="text-lg font-black">مختبر Playwright: ضغطت Archive وظهرت رسالة النجاح، بس أي سجل تغيّر؟</h4>
    <p class="mt-2 leading-7">جدول تدريبي فيه سجلان <bdi dir="ltr">R-A</bdi> و<bdi dir="ltr">R-B</bdi>، ولكل سجل زر بنفس اسم الوصول <bdi dir="ltr">Archive</bdi>. المطلوب أرشفة B فقط. إذا اختار الاختبار أول زر مطابق ثم اكتفى برسالة Archived العامة، فقد يسجّل نجاحًا بينما الصف الخطأ تغيّر.</p>
    <p class="mt-2 leading-7">قبل التشغيل توقّع نتيجة نفس الاختبار بترتيب الصفوف A ثم B وبالترتيب العكسي. وبعد تحديد الصف B بالمعرّف، ماذا لو كان معالج الزر نفسه معطوبًا ويعدّل الصف الأول دائمًا؟ اختيار العنصر الصحيح والتأكد من أثره شرطان مختلفان.</p>
    <p class="mt-2 leading-7">انسخ المقطع إلى <bdi dir="ltr"><code>row_identity_lab.mjs</code></bdi> في مجلد تدريب منفصل فيه Node.js 22+ وحزمة <bdi dir="ltr">playwright</bdi> ومتصفح Chromium متوافق مثبتان. شغّله بـ <bdi dir="ltr"><code>node row_identity_lab.mjs</code></bdi>. إذا كنت تستخدم متصفحًا محليًا محددًا، يدعم المثال متغير <bdi dir="ltr"><code>CHROMIUM_EXECUTABLE</code></bdi> لمساره. يفتح سياق متصفح جديدًا لكل تجربة ويضع HTML اصطناعيًا في صفحة فارغة مع الشبكة معطلة. لا يفتح مشروعك أو قاعدة بيانات أو بيانات شخصية.</p>
    ${copyableCode(rowIdentityBrowserLab, 'نسخ مختبر هوية صف الاختبار', 'JavaScript / Playwright · row_identity_lab.mjs')}
    <details class="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
      <summary class="min-h-[44px] cursor-pointer py-2 font-bold focus-visible:outline-2 focus-visible:outline-offset-2">اكشف الفرق بين نجاح الرسالة وصحة هوية السجل</summary>
      <ol class="mt-3 grid gap-2 text-sm leading-7">
        <li class="rounded-lg border border-[var(--border-color)] p-3"><strong>اختبار ضعيف:</strong> رسالة Archived ظهرت بالترتيبين. عند A ثم B، تغيّر A وبقي B active؛ عند B ثم A تغيّر B مصادفةً. استخدام <bdi dir="ltr"><code>first()</code></bdi> لا يتبع المعرّف المطلوب هنا.</li>
        <li class="rounded-lg border border-[var(--border-color)] p-3"><strong>اختبار محدد الهوية:</strong> حدّد صف B بخلية المعرّف بالاسم المطابق، وتحقّق أنه وحيد، ثم اختر زره داخل الصف. افحص بعد النقر أن B أصبح archived وأن A ظل active، في كلا الترتيبين.</li>
        <li class="rounded-lg border border-[var(--border-color)] p-3"><strong>عيب متعمد في المعالج:</strong> حتى مع تحديد B الصحيح، معالج الأرشفة المعطوب يعدّل الصف الأول. الاختبار يكشفه عندما A أولًا، لكنه يمرّ عندما B أولًا. لذلك نحتفظ بالترتيبين وبالتأكيدات المستقلة على السجل المستهدف والسجل غير المستهدف.</li>
      </ol>
      <p class="mt-3 leading-7">ليس كل استخدام <bdi dir="ltr">first()</bdi> خطأ؛ إذا العقد يطلب الإجراء على العنصر الأول تحديدًا، فالترتيب جزء من الشرط. التجربة تبيّن خطورة استخدامه بدل هوية سجل محددة. لا تغيّر أسماء الأزرار أو بيانات البداية فقط لتجعل الاختبار يمر.</p>
    </details>
    <p class="mt-3 leading-7">في <bdi dir="ltr"><code>docs/TEST_RESULTS.md</code></bdi> سجّل المعرّف المقصود وترتيب البداية والنتيجة لكل صف والمتوقع والمشاهد، ووضّح مصدر البيانات وطبقة الاختبار. شغّل القراءة الفعلية من خادم اختبار منفصل إذا أردت إثبات الحفظ. هذه تجربة Chromium لواجهة HTML محلية وسلوك DOM، لا تثبت HTTP أو ORM أو قاعدة بيانات أو حفظًا دائمًا أو صلاحيات. <a href="#test-assertion-strength-proof" class="inline-flex min-h-[44px] items-center font-bold underline">راجع قوة تأكيد النتيجة</a>.</p>
    ${testEvidenceChoiceReturn('test-row-identity-proof')}
    <!-- reader-example-return:test-row-identity-proof -->
  </section>

  <section class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 sm:p-5" aria-labelledby="test-empty-loop-proof">
    <h4 id="test-empty-loop-proof" class="text-lg font-black">مختبر Playwright: الاختبار نجح، بس ما فحص ولا صف</h4>
    <p class="mt-2 leading-7">نفترض عقدًا تدريبيًا لقائمة يُفترض أن تعرض R-A ثم R-B وكلاهما active. كتب المختبِر حلقة تفحص حالة كل صف موجود. إذا تعطّل تحميل البيانات أو تغيّر المحدد ولم يجد أي صف، الحلقة لا تعمل أصلًا؛ لا يفشل تأكيد واحد لأن ما في تأكيد نُفّذ. لكن في رحلة أخرى يطلب العقد قائمة فارغة ورسالة واضحة. الفراغ نفسه لا يعني نجاحًا أو فشلًا بدون تحديد المتوقع.</p>
    <div class="mt-3 grid gap-2 sm:grid-cols-2 text-sm leading-7">
      <div class="min-w-0 rounded-lg border border-[var(--border-color)] p-3"><strong>نتيجة متوقعة: سجلان</strong><pre dir="ltr" class="whitespace-pre-wrap break-words text-left">R-A · active
R-B · active</pre><p>افحص العدد والهوية والحالة من معيار مستقل، وليس أي صف وجدته فقط.</p></div>
      <div class="min-w-0 rounded-lg border border-[var(--border-color)] p-3"><strong>نتيجة متوقعة: فارغة</strong><pre dir="ltr" class="whitespace-pre-wrap text-left">[] · No records</pre><p>صفر صف متوقع هنا، لكن يلزم أيضًا فحص الرسالة المطلوبة بدل اعتبار فشل العرض فراغًا سليمًا.</p></div>
    </div>
    <p class="mt-3 leading-7">انسخ <bdi dir="ltr"><code>empty_loop_lab.mjs</code></bdi> إلى مجلد تدريب مستقل فيه Node.js 24 وحزمة Playwright ومتصفح Chromium متوافقان (التثبيت الأول يحتاج اتصالًا). شغّله بـ <bdi dir="ltr"><code>node empty_loop_lab.mjs</code></bdi>. يمكن تحديد مسار المتصفح المحلي عبر CHROMIUM_EXECUTABLE. المثال يعرض ثماني صفحات HTML اصطناعية ثابتة في سياقات بلا شبكة. نحصي مرات تنفيذ التأكيد داخل الحلقة، ثم نجرب العدد وحده، ثم نقارن القيم والرسالة مع العقد. نفصل مطابقة DOM الخام عن ظهور الصفوف والرسالة فعليًا حسب isVisible في Chromium. لا نختبر انتظار التحميل في هذه الصفحة الثابتة.</p>
    ${copyableCode(emptyLoopLab, 'نسخ مختبر الحلقة الفارغة', 'JavaScript / Playwright · empty_loop_lab.mjs')}
    <details class="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
      <summary class="min-h-[44px] cursor-pointer py-2 font-bold">اكشف عدد التأكيدات ونتيجة كل فحص</summary>
      <ul class="mt-2 list-disc ps-5 space-y-2 leading-7">
        <li>الحالة missing: الحلقة تمرّ مع صفر تأكيد، لكن توقع السجلين يفشل في فحص العدد والقيم. لا تسجّل نجاح الرحلة.</li>
        <li>الحالة wrong-id: عدد الصفوف اثنان وحالتهما active، لكن R-X حل محل R-B. الحلقة والعدد ينجحان؛ فحص القيم الدقيقة يفشل.</li>
        <li>الحالة wrong-state: المعرّفان والعدد صحيحان لكن واحدة archived، فيفشل فحص الحالة وفحص القيم.</li>
        <li>الحالة empty-ok: صفر صف متوقع مع No records، فتنجح المقارنة الصريحة. أما empty-no-message فتمر الحلقة والعدد لكن الرسالة المطلوبة غائبة؛ تفشل المقارنة النهائية.</li>
        <li>في hidden-row، الصف R-B موجود في DOM بنفس المعرّف والحالة الصحيحة، لكنه hidden. الحلقة والعدد ومطابقة النص الخام تمر؛ فحص الظهور يفشل، وبالتالي العقد النهائي يفشل. وجود النص في DOM ليس دليلًا على ظهوره.</li>
        <li>في hidden-empty-message يوجد النص No records في DOM لكنه مخفي، فيمر فحص النص والعدد صفرًا وتفشل نتيجة الظهور. لاحظ أننا نحتاج مطابقة العقد والظهور معًا؛ في missing فحص الظهور وحده يمر لأن لا صفوف في الحلقة، لكن العقد النهائي يفشل. isVisible في هذه العينة لا يثبت عدم حجب عنصر أو وجوده داخل مجال العرض أو قابلية استخدامه بقارئ شاشة.</li>
      </ul>
      <p class="mt-2 leading-7">نجاح سكربت المختبر يعني أنه كشف الفروق المقصودة؛ لا يعني أن الحالات المعيبة نجحت وفق العقد. <bdi dir="ltr"><code>locator.all()</code></bdi> يُرجع العناصر المطابقة الموجودة وقت الاستدعاء ولا ينتظر ظهورها. هنا HTML ثابت؛ في مشروعك انتظر حالة اكتمال الطلب الموثقة، واستعمل تأكيدات Playwright التي تعيد التحقق مثل <bdi dir="ltr"><code>await expect(rows).toHaveCount(2)</code></bdi> حسب العقد بدل انتظار زمني عشوائي، ثم افحص القيم والرسالة والظهور المطلوب. عند انتظار الظهور استخدم تأكيدًا يعيد التحقق مثل <bdi dir="ltr"><code>await expect(row).toBeVisible()</code></bdi> بدل الاعتماد على نص DOM فقط؛ هذه اللقطات ثابتة ولا تختبر الانتظار. لا تجعل العدد اثنين قاعدة لكل القوائم.</p>
    </details>
    <p class="mt-3 leading-7"><strong>دليل مشروعك:</strong> في <bdi dir="ltr"><code>docs/TEST_RESULTS.md</code></bdi> سجّل الحالة المطلوبة والصفوف المتوقعة والمشاهدة وعدد التأكيدات والرسالة ومصدر البيانات، وافصل القيم الموجودة في DOM عن نتيجة الظهور. افصل انتظار التحميل عن حالة الفراغ المعتمدة. هذا مختبر Chromium لصفحات DOM ثابتة فقط، لا API أو قاعدة بيانات أو اختبار تحميل حي أو صلاحيات. سجّل «لم يُنفّذ» لما لم تختبره. <a href="#test-assertion-strength-proof" class="inline-flex min-h-[44px] items-center font-bold underline">راجع قوة تأكيد الاختبار</a> · <a href="https://playwright.dev/docs/api/class-locator#locator-all" class="underline">Playwright: locator.all</a> · <a href="https://playwright.dev/docs/test-assertions" class="underline">تأكيدات Playwright</a>. مثال قابل للنسخ وليس ملف تنزيل مستقلًا.</p>
    ${testEvidenceChoiceReturn('test-empty-loop-proof')}
    <!-- reader-example-return:test-empty-loop-proof -->
  </section>

  <section class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 sm:p-5" aria-labelledby="test-async-boundary-proof">
    <h4 id="test-async-boundary-proof" class="text-lg font-black">مختبر: الاختبار أخضر، بس التأكيد لسه ما وصل دوره</h4>
    <p class="mt-2 leading-7">حتى إذا كتبنا التأكيد الصحيح للعنوان بعد وصول الرد، لازم أداة الاختبار تنتظر اكتماله. في عقد تدريبي ننتظر قيمة <bdi dir="ltr">approved</bdi>؛ التنفيذ المعيب يرجع draft. دالة الفحص غير المتزامنة تنتظر وعدًا (Promise) يمثل وصول النتيجة. لو بدأناها من جسم الاختبار ولم ننتظرها أو نرجعها، ثم التقطنا خطأها المتأخر خارج حد الاختبار، ممكن يعلن runner النجاح قبل تنفيذ التأكيد.</p>
    <div class="mt-3 grid gap-2 sm:grid-cols-2">
      <div class="min-w-0 rounded-lg border border-[var(--border-color)] p-3"><strong>فحص منفصل عن الاختبار (عيب مقصود)</strong><p class="text-sm leading-7">اخرج من جسم الاختبار أولًا، ثم احسم الوعد يدويًا. عدّاد التأكيد عند نهاية الاختبار 0؛ نلاحظ النتيجة المتأخرة منفصلة.</p></div>
      <div class="min-w-0 rounded-lg border border-[var(--border-color)] p-3"><strong>فحص ينتظره الاختبار</strong><p class="text-sm leading-7">احسم الوعد داخل الاختبار وانتظر <bdi dir="ltr"><code>await task</code></bdi>؛ الخطأ جزء من نتيجة runner. اختبر القيمة المعيبة والصحيحة بنفس التأكيد.</p></div>
    </div>
    <p class="mt-3 leading-7">انسخ <bdi dir="ltr"><code>async_test_boundary_lab.mjs</code></bdi> إلى ملف تدريبي جديد وشغّل <bdi dir="ltr"><code>node async_test_boundary_lab.mjs</code></bdi> (Node.js 24 دون حزم إضافية). يشغّل <bdi dir="ltr"><code>node:test</code></bdi> فعليًا في أربع عمليات Node محلية منفصلة، ويحصي التأكيدات عند حسم نتيجة الاختبار وبعد حسم الوعد. نتحكم بالوعد يدويًا، دون انتظار زمني أو شبكة أو ملفات مشروع. التقاط الفشل المتأخر خارج الاختبار هنا مقصود لإظهاره؛ لا تنسخ طريقة إخفائه إلى الاختبار الفعلي.</p>
    ${copyableCode(asyncBoundaryLab, 'نسخ مختبر حدود الاختبار غير المتزامن', 'Node.js · async_test_boundary_lab.mjs · node:test')}
    <details class="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
      <summary class="min-h-[44px] cursor-pointer py-2 font-bold focus-visible:outline-2 focus-visible:outline-offset-2">اكشف عدد التأكيدات ونتيجة runner</summary>
      <pre dir="ltr" class="whitespace-pre-wrap break-words text-left text-xs leading-6" aria-label="مخرجات الاختبار غير المتزامن">detached/draft pass=1 fail=0 exit=0 at-end=0 late=ERR_ASSERTION final=1
detached/approved pass=1 fail=0 exit=0 at-end=0 late=OK final=1
awaited/draft pass=0 fail=1 exit=1 at-end=1 late=- final=1
awaited/approved pass=1 fail=0 exit=0 at-end=1 late=- final=1</pre>
      <p class="mt-2 leading-7">في الحالتين المنفصلتين انتهى الاختبار قبل التأكيد؛ حتى القيمة الصحيحة لا تجعل ذلك دليلًا من الاختبار نفسه. في awaited/draft فشل التأكيد داخل الاختبار، وفي awaited/approved نجح بعد تنفيذه. بعض أدوات الاختبار تكتشف نشاطًا غير منتهٍ أو رفض وعد غير ملتقط وتفشل التشغيل؛ لا يعني المثال أن نسيان await دائمًا يؤدي إلى نجاح زائف.</p>
    </details>
    <p class="mt-3 leading-7">في <bdi dir="ltr"><code>docs/TEST_RESULTS.md</code></bdi> وثّق ما ينتظره الاختبار وما يؤكده بعده، وجرب عيبًا معلومًا على نسخة تدريبية وتأكد أن الفشل يعود للـ runner لا لمجرد رسالة خارجية. لا تضف انتظارًا عشوائيًا أو catch يتجاهل الخطأ لتصبح النتيجة خضراء. هذه عمليات Node محلية لنتيجة اصطناعية فقط؛ لا متصفح أو API أو قاعدة أو CI حقيقي. مثال كامل للنسخ وليس ملف تنزيل مستقلًا. <a href="#test-empty-loop-proof" class="inline-flex min-h-[44px] items-center font-bold underline">راجع مثال صفر تأكيد داخل الحلقة</a>.</p>
    ${testEvidenceChoiceReturn('test-async-boundary-proof')}
    <!-- reader-example-return:test-async-boundary-proof -->
  </section>

  <section class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 sm:p-5" aria-labelledby="test-pairwise-coverage-proof">
    <h4 id="test-pairwise-coverage-proof" class="text-lg font-black">مختبر: كل زوج من المدخلات مفحوص، بس تركيبة كاملة ناقصة</h4>
    <p class="mt-2 leading-7">نفترض عقدًا تدريبيًا لشارة اتصال في واجهة: لغة English/Arabic، عرض واسع/مضغوط، متصل/بدون اتصال. لكل تركيبة لازم ترجع الدالة اللغة والعرض وحالة الاتصال المناسبة. هذه قيم المنطق فقط؛ لا نفحص تصميمًا حقيقيًا أو متصفحًا. مع 3 مدخلات لكل منها قيمتان عندنا <bdi dir="ltr">2 × 2 × 2 = 8</bdi> تركيبات.</p>
    <div class="mt-3 grid gap-2 sm:grid-cols-2 text-sm leading-7">
      <div class="min-w-0 rounded-lg border border-[var(--border-color)] p-3"><strong>Pairwise · 4 تركيبات</strong><p><bdi dir="ltr">000, 011, 101, 110</bdi> (0/1 تمثل الخيارات بالترتيب المذكور). لو نظرت للغة والعرض فقط، أو اللغة والاتصال، أو العرض والاتصال: كل زوج من المحاور يرى الحالات 00 و01 و10 و11.</p></div>
      <div class="min-w-0 rounded-lg border border-[var(--border-color)] p-3"><strong>كل التركيبات · 8</strong><p>التركيبات <bdi dir="ltr">001, 010, 100, 111</bdi> مش ضمن المجموعة الأولى. عيبنا المصطنع يخفي الشارة عند Arabic + compact + offline تحديدًا. توقّع هل تكتشفه المجموعة الأولى؟</p></div>
    </div>
    <p class="mt-3 leading-7">انسخ المثال إلى <bdi dir="ltr"><code>pairwise_coverage_lab.py</code></bdi> وشغّله بـ <bdi dir="ltr"><code>python pairwise_coverage_lab.py</code></bdi> (Python 3.11+ دون <code dir="ltr">-O</code>). نحصّر كل التركيبات بـ itertools، ونقارن القيم المتوقعة المحددة لكل تركيبة من جدول العقد. لا تستخدم الدالة قيد الاختبار نفسها كمصدر للإجابة المتوقعة.</p>
    <p class="mt-2 leading-7"><strong>مثال مستقل بقيد قبول:</strong> افترض طلبًا تدريبيًا (ليس BorrowHub): استلام/توصيل، عنوان غائب/مرفق، إيصال رقمي/ورقي. في مسار القبول التوصيل يحتاج عنوانًا. إذًا 100 و101 ليستا من حالات النجاح الممكنة، لكنهما حالتا رفض لازم نفحصهما. عند حساب تغطية أزواج النجاح استبعد الزوج «توصيل + عنوان غائب» من المقام؛ لا تستبعد اختبار الرفض من خطة المنتج.</p>
    <p class="mt-2 text-sm leading-7"><strong>قبل التشغيل:</strong> إذا كانت تأكيدات Python معطّلة بسبب <bdi dir="ltr"><code>-O</code></bdi> أو <bdi dir="ltr"><code>PYTHONOPTIMIZE</code></bdi> يتوقف الكود قبل التجربة. رسالة <bdi dir="ltr"><code>Checks not run</code></bdi> تعني «لم يُنفّذ»، لا نجاحًا.</p>
    ${copyableCode(testPairwiseLab, 'نسخ مختبر تغطية الأزواج', 'Python · pairwise_coverage_lab.py')}
    <details class="mt-3 -mx-1 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-2 sm:mx-0 sm:p-3">
      <summary class="min-h-[44px] cursor-pointer py-2 font-bold focus-visible:outline-2">اكشف نتيجة تغطية الأزواج وكل التركيبات</summary>
      <pre dir="ltr" class="overflow-x-auto whitespace-pre-wrap break-words text-left text-sm leading-6" aria-label="مخرجات تغطية الأزواج المتوقعة">axes 1-2: 4/4 pairs
axes 1-3: 4/4 pairs
axes 2-3: 4/4 pairs
not run in pairwise: 001, 010, 100, 111
correct/pairwise: 4/4 passed
correct/all: 8/8 passed
broken/pairwise: 4/4 passed
broken/all: 7/8 passed
111 expected ('ar', 'compact', 'offline') actual ('ar', 'compact', 'hidden')
constrained success pairs: 11/11 (raw 12)
success coverage: 5/6 run; pass: 5/5
success NOT RUN: 011
outside success scope: 100, 101
negative contract tests: 2/2 passed
browser / app / storage: NOT RUN</pre>
      <p class="mt-2 leading-7">كل زوج من المحاور مغطى 4/4، لكن المجموعة الأولى نجحت 4/4 حتى على النسخة المعطوبة. التركيبة 111 لم تُشغّل فيها. عند تجربة كل التركيبات فشلت هذه الحالة لأن المتوقع offline والفعلي hidden. نجاح سكربت المقارنة يعني أنه وجد الفشل المصطنع المتوقع، لا أن التنفيذ المعطوب نجح 8/8.</p>
      <p class="mt-2 leading-7">في مثال الطلب المستقل حسبنا 11/11 من أزواج النجاح الممكنة بدل 12 زوجًا خامًا، لكن شغّلنا 5 من 6 تركيبات نجاح فقط؛ 011 بقيت لم تُشغّل. الحالتان 100 و101 خارج مقام النجاح، واختبرنا رفضهما بشكل مستقل (2/2). المقام الأصغر تابع للعقد المعلن، لا وسيلة لإخفاء حالة فشلت.</p>
    </details>
    <p class="mt-3 leading-7">في <bdi dir="ltr"><code>docs/TEST_RESULTS.md</code></bdi> سجّل المحاور وقيمها ومصدر العقد، التركيبات المختبرة وتلك التي لم تُشغّل، ثم أضف الحالات الثلاثية أو الأعلى ذات الأثر المهم حسب مخاطر مشروعك. Pairwise يقلّل عدد الحالات ولكنه ليس إثباتًا لكل التفاعلات. في عينة الشارة كل التركيبات الثماني قانونية. في مثال الطلب فصلنا قيود مسار النجاح من اختبارات الرفض. وثّق القيود ولا تحسب التركيبات غير الممكنة كاختبارات ناجحة. لم نفحص المتصفح أو الوصولية أو انقطاع الشبكة الحقيقي أو التخزين. <a href="#test-assertion-strength-proof" class="inline-flex min-h-[44px] items-center font-bold underline">راجع الفرق بين تغطية المدخلات وقوة التأكيد</a>.</p>
    ${testEvidenceChoiceReturn('test-pairwise-coverage-proof')}
    <!-- reader-example-return:test-pairwise-coverage-proof -->
  </section>

  <section class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 sm:p-5" aria-labelledby="test-expected-failure-proof">
    <h4 id="test-expected-failure-proof" class="text-lg font-black">مختبر: المجموعة خضراء، بس اختبار معروف إنه يفشل</h4>
    <p class="mt-2 leading-7">في عينة تدريبية، المطلوب أن يقرأ اختبار العنوان الحالة <bdi dir="ltr">approved</bdi> بعد إجراء الحفظ؛ النسخة المعيبة ترجع <bdi dir="ltr">draft</bdi>. يوجد اختبار قراءة آخر ينجح، واختبار دور ثانٍ متخطّى لأن بياناته غير مجهزة. في Python unittest، قد يسمح <bdi dir="ltr"><code>@unittest.expectedFailure</code></bdi> للمجموعة أن تُعتبر ناجحة رغم فشل اختبار معلّم. هذا لا يعني أن الشرط نجح، ولا أن كل اختبار في العداد دخل جسمه.</p>
    <div class="mt-3 grid gap-2 sm:grid-cols-2 text-sm leading-7">
      <div class="min-w-0 rounded-lg border border-[var(--border-color)] p-3"><strong>فشل متوقّع</strong><p>الاختبار المعلّم يدخل جسمه ويفشل، لكن نتيجة المجموعة قد تكون خضراء. سجّل العيب والدليل وسبب العلامة، لا Passed.</p></div>
      <div class="min-w-0 rounded-lg border border-[var(--border-color)] p-3"><strong>متخطّى</strong><p>الاختبار موجود في المجموعة، لكن جسمه لا يعمل. سجّل Not Run وسبب تعذّر التجهيز.</p></div>
      <div class="min-w-0 rounded-lg border border-[var(--border-color)] p-3"><strong>نجاح غير متوقّع</strong><p>بعد إصلاح الحالة قد ينجح التأكيد وهو معلّم؛ unittest يصنّفه Unexpected Success، والمجموعة لا تُعتبر ناجحة.</p></div>
      <div class="min-w-0 rounded-lg border border-[var(--border-color)] p-3"><strong>فشل مختلف</strong><p>قد تسجّل العلامة خطأً آخر مثل تعذّر قراءة العينة كفشل متوقع أيضًا. افحص نوع الخطأ ومكانه قبل نسبة النتيجة للعيب المعروف.</p></div>
    </div>
    <p class="mt-3 leading-7"><strong>توقّع قبل التشغيل:</strong> هل نقدر نكتب 3/3 Passed عندما تكون <bdi dir="ltr"><code>wasSuccessful()</code></bdi> صحيحة؟ ماذا لو رجع العنوان الصحيح لكن العلامة القديمة بقيت؟ انسخ المقطع لملف تدريبي <bdi dir="ltr"><code>expected_failure_lab.py</code></bdi> وشغّله بـ <bdi dir="ltr"><code>python expected_failure_lab.py</code></bdi> (Python 3.11+ دون <code dir="ltr">-O</code>). خمس مجموعات unittest في الذاكرة بتسلسل ثابت، ثم مجموعتان مستقلتان فيهما طريقة اختبار واحدة وثلاث حالات فرعية لكل مجموعة. في الأولى نحسب النتائج العادية من فئات متمايزة؛ في الثانية نبيّن لماذا لا يصلح طرح عدد الفشل من عدد طرق الاختبار لحساب نجاح الحالات الفرعية. لا خادم أو قاعدة بيانات أو ملفات مشروع.</p>
    <p class="mt-2 text-sm leading-7"><strong>قبل التشغيل:</strong> إذا كانت تأكيدات Python معطّلة بسبب <bdi dir="ltr"><code>-O</code></bdi> أو <bdi dir="ltr"><code>PYTHONOPTIMIZE</code></bdi> يتوقف الكود قبل التجربة. رسالة <bdi dir="ltr"><code>Checks not run</code></bdi> تعني «لم يُنفّذ»، لا نجاحًا.</p>
    ${copyableCode(testExpectedFailureLab, 'نسخ مختبر الفشل المتوقّع', 'Python · expected_failure_lab.py · unittest')}
    <details class="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
      <summary class="min-h-[44px] cursor-pointer py-2 font-bold focus-visible:outline-2 focus-visible:outline-offset-2">اكشف نتائج فئات الاختبارات</summary>
      <pre dir="ltr" class="whitespace-pre-wrap break-words text-left text-xs leading-6" aria-label="مخرجات الفشل المتوقّع">plain-broken: tests=3 pass=1 fail=1 errors=0 skipped=1 xfail=0 xpass=0 suite_ok=False reason=-
marked-broken: tests=3 pass=1 fail=0 errors=0 skipped=1 xfail=1 xpass=0 suite_ok=True reason=AssertionError
marked-unavailable: tests=3 pass=1 fail=0 errors=0 skipped=1 xfail=1 xpass=0 suite_ok=True reason=RuntimeError
marked-fixed: tests=3 pass=1 fail=0 errors=0 skipped=1 xfail=0 xpass=1 suite_ok=False reason=-
reviewed-fixed: tests=3 pass=2 fail=0 errors=0 skipped=1 xfail=0 xpass=0 suite_ok=True reason=-
second-role body: NOT RUN in all cases
all-good: methods=1 failures=0 naive=1 parent_pass=1 suite_ok=True
subcases: R-A:OK, R-B:OK, R-C:OK
two-bad: methods=1 failures=2 naive=-1 parent_pass=0 suite_ok=False
subcases: R-A:AssertionError, R-B:OK, R-C:AssertionError
application / database / CI: NOT RUN</pre>
      <p class="mt-2 leading-7">في marked-broken لدينا نجاح عادي واحد وفشل متوقّع واحد ومتخطّى واحد، لا 3 نجاحات. وفي marked-unavailable النتيجة المجمعة نفسها لكن السبب مختلف: خطأ القراءة لا يثبت حدوث عيب العنوان. بعد وصول العنوان الصحيح، راجع العقد والعيب وعلامة expectedFailure، ثم أعد تشغيل التأكيد العادي دون إضعافه. حتى reviewed-fixed يبقى الدور الثاني Not Run. نجاح سكربت التدريب يعني أنه لاحظ الفئات الخمس كما توقّعنا، لا أن عيب النسخة الأولى أُصلح فعليًا.</p>
      <div class="mt-3 rounded-lg border border-[var(--border-color)] p-3 text-sm leading-7">
        <strong>تجربة منفصلة: طريقة اختبار واحدة، ثلاث حالات فرعية</strong>
        <p class="mt-2">داخل <bdi dir="ltr"><code>subTest(record=record)</code></bdi> نفحص R-A وR-B وR-C. في all-good نجحت الحالات الثلاث لكن testsRun=1 ونجحت الطريقة الأم مرة واحدة. في two-bad فشل تأكيد A وC ونجح B، واستمر التنفيذ بعد فشل A. العداد testsRun=1 والفشلان 2؛ الطرح البسيط يعطي -1، وهي ليست عدد نجاحات صالحًا. الطريقة الأم لم تنجح، لكن B نجح كحالة فرعية. سجّل نتيجة كل معرّف من <bdi dir="ltr"><code>addSubTest</code></bdi> ونتيجة الطريقة من <bdi dir="ltr"><code>addSuccess</code></bdi> بشكل منفصل. تجربتنا الفرعية بلا تخطٍ أو أخطاء تجهيز؛ لا تعمّم العدّ على كل أدوات الاختبار.</p>
      </div>
    </details>
    <p class="mt-3 leading-7"><strong>دليل مشروعك:</strong> في <bdi dir="ltr"><code>docs/TEST_RESULTS.md</code></bdi> سجّل معرّف الحالة، النوع الفعلي للنتيجة (Passed / Failed / Not Run مع تفصيل Expected Failure أو Unexpected Success أو Skipped)، السبب والسجل المنقّح والنسخة. إذا فشل تأكيد العقد كما هو متوقع فهو Failed معلوم لا Passed؛ خطأ تجهيز أو قراءة يمنع الحكم على الشرط يبقى دليلًا ناقصًا مع ذكر الخطأ، لا تأكيدًا لنفس العيب. راجع العلامات مع صاحب القرار، ولا تستخدمها لإخفاء فشل بوابة الإصدار. لم نفحص CI أو واجهة أو API أو قاعدة مشروعك. <a href="#test-assertion-strength-proof" class="inline-flex min-h-[44px] items-center font-bold underline">راجع قوة تأكيد الاختبار</a>.</p>
    ${testEvidenceChoiceReturn('test-expected-failure-proof')}
    <!-- reader-example-return:test-expected-failure-proof -->
  </section>

  <section class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 sm:p-5" aria-labelledby="test-pipeline-status-proof">
    <h4 id="test-pipeline-status-proof" class="text-lg font-black">الاختبار فشل، بس أمر حفظ السجل رجّع صفر</h4>
    <p class="mt-2 leading-7">عند تشغيل اختبار باستخدام <code dir="ltr">test_command | tee report.log</code> في Bash، نجاح <code dir="ltr">tee</code> قد يخفي فشل أمر الاختبار من رمز خروج سلسلة الأوامر. وجود ملف السجل أو نجاح الخطوة الظاهري ليس دليلًا على نجاح الاختبار.</p>
    <div class="mt-3 grid gap-2 sm:grid-cols-2">
      <div class="min-w-0 rounded-lg border border-[var(--border-color)] p-3"><strong>بدون pipefail</strong><p class="mt-1 text-sm leading-7">الاختبار المصطنع يرجع 7، وtee يرجع 0؛ رمز السلسلة 0 لأن Bash يأخذ رمز آخر أمر افتراضيًا.</p></div>
      <div class="min-w-0 rounded-lg border border-[var(--border-color)] p-3"><strong>مع pipefail</strong><p class="mt-1 text-sm leading-7">ترجع السلسلة رمز آخر أمر فشل (من جهة اليمين)، وهو 7 في هذه الحالة، حتى لو حُفظ السجل.</p></div>
    </div>
    <p class="mt-3 leading-7">انسخ المقطع إلى ملف جديد <code dir="ltr">pipeline_status_lab.sh</code> وشغّله بـ <code dir="ltr">bash pipeline_status_lab.sh</code> في Bash على Linux أو WSL مع tee وcmp. المقطع يشغّل أمرًا وهميًا يرجع 7 عمدًا ويكتب ملفين فقط بمجلد مؤقت ينظّفه بعدها. الأقواس تحصر خيارات Bash في عملية فرعية؛ <code dir="ltr">set +e</code> هنا فقط لنستمر بعد الفشل المقصود ونقارن، وليس توصية لتجاهل أخطاء خطوات CI.</p>
    ${copyableCode(pipelineStatusLab, 'نسخ مختبر رمز خروج الاختبار', 'Bash · pipeline_status_lab.sh')}
    <details class="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-2 sm:p-3">
      <summary class="min-h-[44px] cursor-pointer py-2 font-bold focus-visible:outline-2 focus-visible:outline-offset-2">اكشف رموز الخروج المتوقعة</summary>
      <pre dir="ltr" class="whitespace-pre-wrap break-words text-left text-sm leading-6" aria-label="نتائج سلسلة الأوامر المتوقعة">without: pipeline=0
steps: test=7 tee=0
with: pipeline=7
steps: test=7 tee=0
logs: identical
fixture check: OK</pre>
      <p class="mt-2 leading-7">الملفان متطابقان لكن رمز السلسلة مختلف. المصفوفة <code dir="ltr">PIPESTATUS</code> تعرض رمز كل أمر من آخر سلسلة أمامية، لذلك نحفظها مع <code dir="ltr">$?</code> مباشرة قبل تنفيذ أي أمر آخر. «fixture check: OK» يعني أن المثال كشف الإخفاء كما توقعنا، لا أن الاختبار الوهمي نجح.</p>
    </details>
    <p class="mt-3 text-sm leading-7">في <code dir="ltr">docs/TEST_RESULTS.md</code> سجّل أمر التشغيل الفعلي ونوع shell ورمز خروج أداة الاختبار والسلسلة، ومكان حفظ سجل خالٍ من الأسرار. في بيئة اختبار معزولة، جرّب فشلًا مقصودًا وتأكد أن خطوة CI نفسها تُسجّل الفشل ولا تسمح بمرور بوابة الإصدار. لا تنسخ set +e من المختبر إلى خط النشر. وجود pipefail وحده لا يثبت تنفيذ كل التأكيدات أو يمنع كل طرق تجاهل الفشل. المثال محلي، ولم يختبر CI أو مشروعك الحقيقي. <a href="https://www.gnu.org/software/bash//manual/bash.pdf#page=16" class="underline">مرجع Bash: Pipelines</a> · <a href="https://www.gnu.org/software/bash//manual/bash.pdf#page=93" class="underline">مرجع PIPESTATUS</a>.</p>
    ${testEvidenceChoiceReturn('test-pipeline-status-proof')}
    <!-- reader-example-return:test-pipeline-status-proof -->
  </section>


  <div class="callout tip my-6">
    <div class="callout-header"><span class="callout-icon">📌</span><span>BorrowHub دراسة حالة فقط</span></div>
    <p class="leading-7">مسارات المعدات وطلبات الإعارة والأدوار والقيود الواردة هنا تشرح طريقة اشتقاق رحلة قابلة للاختبار. استخرج متطلبات مشروعك أنت من PRD وSRS وعقد API، ولا تنسخ أدوار BorrowHub أو حالات مخزونه أو قيمه الرقمية تلقائيًا.</p>
  </div>
</section>
`;

export const t15Entries: TopicItem[] = [
  {
    id: 'frontend-backend-integration',
    number: '45',
    slug: 'frontend-backend-integration',
    title: 'ربط Frontend مع Backend: الطلبات والجلسات والأخطاء',
    subtitle: 'استبدل البيانات التمثيلية بطلبات فعلية وفق عقد API الموثق',
    category: 'frontend',
    categoryName: 'الربط والتكامل',
    stageTag: 'المرحلة التطبيقية · تكامل الواجهة والخادم',
    summary: 'طابق واجهة مشروعك مع docs/API_CONTRACTS.md وdocs/PERMISSIONS_MATRIX.md، ثم اربط ميزة واحدة بطلب API فعلي. افهم Session Cookie وBearer token كخيارين يحددهما العقد، وميّز حالات المصادقة والصلاحيات والأخطاء دون افتراض endpoint أو envelope غير موثق.',
    tags: ['Frontend', 'Backend', 'API Contract', 'Session', 'Cookie', 'Bearer Token', 'Authorization', 'Error Handling'],
    contentTypes: ['code', 'checklist'],
    diagramCount: 0,
    promptCount: 0,
    codeSnippetCount: 10,
    checklistCount: 7,
    readingTimeMinutes: calculateReadingTime(topic45FrontendApiHtml),
    htmlContent: topic45FrontendApiHtml,
    goal: 'ربط رحلة واحدة في واجهة مشروع الطالب بخادم فعلي وفق API contract متطابق، وإظهار نتيجة الطلب وأخطاء الجلسة والصلاحيات والشبكة دون اختراع مسارات أو استجابات.',
    prerequisites: [
      'واجهة أولية قابلة للتجربة وخطة وعقود بيانات Frontend (المواضيع 34–37).',
      'وثيقة API المعتمدة docs/API_CONTRACTS.md ومصفوفة الصلاحيات docs/PERMISSIONS_MATRIX.md (الموضوع 40).',
      'اختيار إطار خادم واحد وتنفيذ المصادقة والصلاحيات ومنطق العمل وفق المشروع (المواضيع 41–44).',
      'متطلبات PRD وSRS وسيناريوهات User Flow الخاصة بالميزة.'
    ],
    steps: [
      '1. اختر رحلة واحدة وراجع متطلباتها ومعيار قبولها في PRD وSRS قبل بدء الربط.',
      '2. طابق method وpath والطلب والاستجابة وأكواد الأخطاء وآلية الجلسة ومصفوفة الدور مع عقد API والتنفيذ الفعلي.',
      '3. سجّل التعارضات بين عقد Frontend وعقد Backend، وحلها في الوثائق والطرفين قبل توصيلهما.',
      '4. اربط الميزة بطلب واحد إلى API الفعلي؛ أبقِ الأسرار في الخادم ولا تستخدم Mock بوصفه مصدر بيانات حقيقيًا.',
      '5. أظهر loading وempty وsuccess وHTTP error وnetwork error وفق الرد الفعلي، ولا تعلن نجاح العملية قبل نجاح الخادم.',
      '6. تحقق من إرسال Cookie أو Bearer token بحسب العقد، مع اعتبار فحص صلاحية العملية مسؤولية الخادم.',
      '7. اختبر الرحلة محليًا أو في بيئة اختبار، ودوّن عنوان API والرد ودليل التشغيل في docs/FRONTEND_API_INTEGRATION.md.'
    ],
    promptRefs: [],
    outputs: [
      'docs/FRONTEND_API_INTEGRATION.md',
      'تغيير Frontend واحد مربوط بعقد API الحقيقي لمشروع الطالب',
      'دليل طلب ورد من بيئة محلية أو اختبارية مع تنقيح أي بيانات حساسة'
    ],
    checklist: [
      'المسار والطريقة وأسماء الحقول مطابقة للعقد الفعلي والتنفيذ الذي جرى فحصه.',
      'اختيار نقل الجلسة أو الرمز مأخوذ من عقد المصادقة ولا يفترض التخزين أو التجديد.',
      'الخادم يتحقق من صلاحيات الدور والموارد؛ إخفاء عناصر الواجهة ليس حماية.',
      'الواجهة تفرق بين 401 و403 وأخطاء التحقق والتعارض وفشل الشبكة بحسب عقد المشروع.',
      'لا تظهر رسالة نجاح قبل رد نجاح، ولا تُمسح مدخلات المستخدم عند فشل قابل للاسترداد.',
      'مصدر البيانات في الرحلة هو API الحقيقي للبيئة المختارة وليس mock أو service worker.',
      'لا توجد أسرار خادم أو رموز جلسة في client bundle أو logs أو مستند التسليم.'
    ],
    publicationStatus: 'unified-complete',
    sequencePosition: 45,
  },
  {
    id: 'full-stack-journey-testing',
    number: '46',
    slug: 'full-stack-journey-testing',
    title: 'Testing: اختبر نجاح الواجهة وفشلها ثم تكامل المنتج',
    subtitle: 'ميّز دليل Frontend عن API وFull-Stack وسجّل غير المنفذ Not Run',
    category: 'qa',
    categoryName: 'الاختبار والجودة',
    stageTag: 'المرحلة التطبيقية · اختبار رحلات المشروع',
    summary: 'ابدأ الفحص أثناء التنفيذ، واختبر النجاح والفشل بطبقات واضحة: مكونات Frontend مع mocks، API وخادم مع قاعدة اختبار، ثم رحلة متصفح Full-Stack دون اعتراض الطلب الحقيقي. سجل ما شغّلته فعلًا فقط، وافصل Passed وFailed وNot Run ولا ترفع فحص الواجهة إلى دليل نجاح منتج كامل.',
    tags: ['Testing', 'Playwright', 'Frontend Test', 'API Integration', 'Full-Stack', 'Success Journey', 'Failure Journey', 'Not Run'],
    contentTypes: ['code', 'checklist'],
    diagramCount: 0,
    promptCount: 0,
    codeSnippetCount: 10,
    checklistCount: 7,
    readingTimeMinutes: calculateReadingTime(topic46TestingJourneysHtml),
    htmlContent: topic46TestingJourneysHtml,
    goal: 'اختبار رحلات نجاح وفشل لمشروع الطالب، وتصنيف كل نتيجة وفق المكونات التي شملها التشغيل، مع تسجيل Passed أو Failed أو Not Run بدليل قابل للمراجعة.',
    prerequisites: [
      'رحلة Frontend مرتبطة بBackend وفق عقد API الفعلي (الموضوع 45).',
      'متطلبات PRD وSRS وقواعد المشروع ومصفوفة الصلاحيات المعتمدة.',
      'بيئة اختبار معزولة وبيانات اختبار قابلة لإعادة الإنشاء؛ لا تستخدم قاعدة الإنتاج.'
    ],
    steps: [
      '1. اختر شرط قبول من PRD/SRS واكتب رحلة نجاح ورحلة فشل متوافقتين مع عقد API ومصفوفة الأدوار.',
      '2. صنّف الاختبار مسبقًا: Unit/Component أو Frontend مع Mock أو API/Backend أو Full-Stack في متصفح.',
      '3. افحص الحالات المرئية مبكرًا بردود معروفة، ووسم هذا الدليل Frontend عندما يعترض الاختبار API.',
      '4. اختبر المسار الخلفي والمصادقة والصلاحيات وقواعد العمل باستخدام قاعدة اختبار منفصلة وبيانات معلومة.',
      '5. شغّل رحلة المتصفح الكاملة على Frontend وBackend الاختباريين دون اعتراض الطلب المستهدف، وافحص أثرها في قاعدة الاختبار.',
      '6. سجّل Passed فقط للتأكيدات التي نفذت ونجحت، وFailed للفشل المشغل، وNot Run لما لم يتوفر تشغيله أو دليله.',
      '7. اكتب docs/INTEGRATION_TEST_PLAN.md وdocs/TEST_RESULTS.md بما يحددان نطاق كل دليل وcommit والبيئة والنتائج.'
    ],
    promptRefs: [],
    outputs: [
      'docs/INTEGRATION_TEST_PLAN.md',
      'اختبارات Frontend وBackend ورحلات Full-Stack المناسبة لمشروع الطالب',
      'docs/TEST_RESULTS.md بنتائج Passed / Failed / Not Run وأدلة التشغيل'
    ],
    checklist: [
      'لكل اختبار متطلب أو عقد أو قاعدة عمل محددة ومعيار نجاح وفشل قابل للملاحظة.',
      'اختبارات Frontend المعترضة بMock موسومة Frontend ولا تُعرض كاختبارات API حقيقي.',
      'اختبارات الخادم تستخدم إعدادًا وبيانات قاعدة اختبار معزولة لا الإنتاج.',
      'رحلة Full-Stack لا تعترض طلب API الذي تدعي اختباره وتستخدم الخادم الحقيقي المخصص للاختبار.',
      'رحلتا النجاح والفشل تتحققان من حالة الواجهة ومن الأثر أو عدم الأثر الخلفي عند انطباقه.',
      'التقرير يفصل Passed وFailed وNot Run ويذكر أمر التشغيل والبيئة وcommit والدليل.',
      'لا يوصف المنتج Full-Stack بأنه ناجح اعتمادًا على TypeScript أو build أو Frontend وحده.'
    ],
    publicationStatus: 'unified-complete',
    sequencePosition: 46,
  },
];
