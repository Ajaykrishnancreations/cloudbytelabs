/** Runs the Google Sheet script against a pretend sheet. */
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import vm from "node:vm";

function load() {
  const tabs: { name: string; rows: string[][] }[] = [{ name: "Sheet1", rows: [] }];
  const cache = new Map<string, string>();
  const sheet = (t: (typeof tabs)[number]): any => ({
    setName: (n: string) => ((t.name = n), sheet(t)),
    getLastRow: () => t.rows.length,
    getMaxRows: () => 1000,
    setFrozenRows() {}, setColumnWidth() {},
    deleteRow: (n: number) => t.rows.splice(n - 1, 1),
    getRange: (row: number, col: number, h: number, w: number) => {
      const range: any = {
        getValues: () => t.rows.slice(row - 1, row - 1 + h).map((r) => r.slice(col - 1, col - 1 + w)),
        setValues: (v: string[][]) => (v.forEach((line, i) => (t.rows[row - 1 + i] = line.map((c) => c.replace(/^'/, "")))), range),
      };
      for (const k of ["setFontWeight", "setBackground", "setNumberFormat", "setWrap", "setVerticalAlignment"]) range[k] = () => range;
      return range;
    },
  });
  const book = {
    getSheetByName: (n: string) => (tabs.some((t) => t.name === n) ? sheet(tabs.find((t) => t.name === n)!) : null),
    getSheets: () => tabs,
    insertSheet: (n: string) => (tabs.push({ name: n, rows: [] }), sheet(tabs.at(-1)!)),
  };
  const context: any = vm.createContext({
    console,
    SpreadsheetApp: { openById: () => book },
    LockService: { getScriptLock: () => ({ waitLock() {}, releaseLock() {} }) },
    CacheService: { getScriptCache: () => ({ get: (k: string) => cache.get(k) ?? null, put: (k: string, v: string) => cache.set(k, v) }) },
    ContentService: { MimeType: { JSON: "" }, createTextOutput: (s: string) => ({ setMimeType: () => JSON.parse(s) }) },
    Utilities: {
      DigestAlgorithm: {}, Charset: {},
      computeDigest: (_: unknown, s: string) => createHash("sha256").update(s).digest(),
      base64Encode: (b: Buffer) => b.toString("base64"),
      formatDate: (d: Date, _z: string, f: string) => (f.startsWith("yyyy") ? d.toISOString().slice(0, 10) : "10:00 AM"),
    },
  });
  vm.runInContext(readFileSync(new URL("./google-sheet.gs", import.meta.url), "utf8"), context);
  context.setup();
  return { rows: (n: string) => tabs.find((t) => t.name === n)!.rows, names: () => tabs.map((t) => t.name), post: (d: object | string) => context.doPost({ postData: { contents: typeof d === "string" ? d : JSON.stringify(d) } }).ok };
}
const person = { name: "Test", email: "test@example.com", message: "Hello there" };

test("sheet: each form has its own tab, and a double send adds one row", () => {
  const s = load();
  assert.deepEqual(s.names(), ["Book a discovery call", "Request case studies", "Ask a question", "Course enquiry", "Chatbot with contact info", "Chatbot without contact info"]);
  for (const [kind, name] of [["discovery", 0], ["case-studies", 1], ["question", 2], ["course", 3]] as const) {
    assert.equal(s.post({ kind, ...person, phone: "+91 98765 43210" }), true);
    assert.equal(s.post({ kind, ...person, phone: "+91 98765 43210" }), true);
    const rows = s.rows(s.names()[name]);
    assert.equal(rows.length, 2, kind);
    assert.equal(rows[0].length, rows[1].length);
  }
  assert.equal(s.rows("Course enquiry")[1][4], "+91 98765 43210");
  for (const bad of [{ kind: "constructor", ...person }, { kind: "question", name: "", email: "x" }, "not json", "x".repeat(20001)]) assert.equal(s.post(bad), false);
  assert.equal(s.post({ kind: "question", ...person, message: "spam", website: "x" }), true);
  assert.equal(s.rows("Ask a question").length, 2);
});
test("sheet: one row per chat, which moves tab once contact details arrive", () => {
  const s = load();
  const chat = { type: "chat", id: "7d9f3c1e-4b52-4c1c-9a55-0a4f0e6f7a11", startedAt: new Date().toISOString(), asked: "1. crm", replied: "1. Yes", count: 2 };
  const [yes, no] = [() => s.rows("Chatbot with contact info"), () => s.rows("Chatbot without contact info")];
  s.post(chat);
  s.post({ ...chat, asked: "1. crm\n2. price", count: 4 });
  assert.equal(no().length, 2);
  assert.match(no()[1][7], /price/);
  s.post({ ...chat, phone: "+91 98765 43210", count: 6 });
  assert.equal(no().length, 1);
  assert.equal(yes().length, 2);
  s.post({ ...chat, count: 4 });
  assert.equal(yes()[1][3], "+91 98765 43210");
  s.post({ ...chat, phone: "+91 98765 43210", name: "Ravi", count: 8 });
  assert.equal(yes().length, 2);
  assert.equal(yes()[1][2], "Ravi");
  s.post({ ...chat, id: "7d9f3c1e-4b52-4c1c-9a55-0a4f0e6f7a22", other: "@ravi" });
  assert.equal(yes().length, 3);
});
