/**
 * CloudLight Solutions: saves website enquiries and chat summaries in the Google Sheet.
 * This runs in Google Apps Script, not on the website. Set-up:
 *   1. Paste it over everything in Code.gs and save.
 *   2. Choose "setup" next to Run and press Run. Google asks for permission once.
 *   3. Deploy > New deployment > Web app. Execute as: Me. Who has access: Anyone.
 *   4. Copy the web app address (it ends in /exec) into sheetUrl in shared/config.ts.
 * It can only add rows. Nobody can read the sheet through it.
 */
const SHEET_ID = "1qKGmFCyjZobFkpaQfg9pd7jpeZoJFc5bw7iDIGOZbWk";
const TIME_ZONE = "Asia/Kolkata";

const CHAT_COLUMNS = [["Name", "name"], ["Phone", "phone"], ["Email", "email"], ["Other contact", "other"], ["Interested in", "topic"], ["What they asked", "asked"], ["How we replied", "replied"], ["Messages", "count"], ["Language", "language"], ["Page", "page"], ["Chat ID", "id"]];
const WITH_CONTACT = "Chatbot with contact info";
const NO_CONTACT = "Chatbot without contact info";
/** Every tab, and which detail goes in which column. Date and Time always come first. */
const TABS = {
  "Book a discovery call": [["Full name", "name"], ["Work email", "email"], ["Company", "company"], ["Needs help with", "topic"], ["Outcome they need", "message"]],
  "Request case studies": [["Full name", "name"], ["Work email", "email"], ["Company", "company"], ["Platform or service", "topic"], ["Industry and what they want to see", "message"]],
  "Ask a question": [["Full name", "name"], ["Work email", "email"], ["Question", "message"]],
  "Course enquiry": [["Full name", "name"], ["Email", "email"], ["Phone", "phone"], ["Interested in", "course"], ["Current status", "status"], ["Preferred timing", "timing"], ["Message", "message"]],
  [WITH_CONTACT]: CHAT_COLUMNS,
  [NO_CONTACT]: CHAT_COLUMNS,
};
const FORMS = { discovery: "Book a discovery call", "case-studies": "Request case studies", question: "Ask a question", course: "Course enquiry" };

/** Creates any missing tab with its headings. Safe to run again: it never clears rows. */
function setup() {
  Object.keys(TABS).forEach(tab);
}
function book() {
  return SpreadsheetApp.openById(SHEET_ID);
}
function tab(name) {
  const file = book();
  const found = file.getSheetByName(name);
  if (found) return found;
  // The empty first tab becomes ours instead of being left over.
  const first = file.getSheetByName("Sheet1");
  const sheet = first && first.getLastRow() === 0 ? first.setName(name) : file.insertSheet(name, file.getSheets().length);
  const headings = ["Date", "Time"].concat(TABS[name].map((c) => c[0]));
  sheet.getRange(1, 1, 1, headings.length).setValues([headings]).setFontWeight("bold").setBackground("#dbe7fb");
  sheet.setFrozenRows(1);
  headings.forEach((h, i) => sheet.setColumnWidth(i + 1, /asked|replied|message|question|outcome|industry/i.test(h) ? 340 : /email/i.test(h) ? 210 : /date|time|messages|language/i.test(h) ? 90 : 150));
  return sheet;
}

function doGet() {
  return json({ ok: true });
}
function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    const raw = e && e.postData ? e.postData.contents : "";
    if (!raw || raw.length > 20000) return json({ ok: false });
    const data = JSON.parse(raw);
    // The hidden box on the form: people never fill it in, robots do.
    if (data.website) return json({ ok: true });
    lock.waitLock(20000);
    if (tooMany()) return json({ ok: false });
    if (data.type === "chat") return json({ ok: saveChat(data) });
    return json({ ok: saveForm(data) });
  } catch (error) {
    console.error(error);
    return json({ ok: false });
  } finally {
    lock.releaseLock();
  }
}

function saveForm(data) {
  const name = Object.prototype.hasOwnProperty.call(FORMS, data.kind) ? FORMS[data.kind] : "";
  if (!name || !text(data.name) || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(text(data.email))) return false;
  // Pressing Send twice, or trying again on a slow connection, adds one row only.
  const cache = CacheService.getScriptCache();
  const key = Utilities.base64Encode(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, [data.kind].concat(TABS[name].map((c) => text(data[c[1]]))).join("|"), Utilities.Charset.UTF_8));
  if (cache.get(key)) return true;
  add(tab(name), stamp(new Date()).concat(TABS[name].map((c) => text(data[c[1]]))));
  cache.put(key, "1", 3600);
  return true;
}

/** One row per chat: it is updated as the chat grows, and moves tab once they share contact details. */
function saveChat(data) {
  const id = text(data.id);
  if (!/^[\w-]{20,40}$/.test(id)) return false;
  const cells = CHAT_COLUMNS.map((c) => text(data[c[1]]));
  const reachable = Boolean(text(data.phone) || text(data.email) || text(data.other));
  const known = findChat(WITH_CONTACT, id);
  const waiting = known ? null : findChat(NO_CONTACT, id);
  const old = known || waiting;
  const started = new Date(data.startedAt);
  const when = old ? old.values.slice(0, 2) : stamp(isNaN(started) ? new Date() : started);
  // A slow, older copy never replaces a newer one.
  if (old && Number(old.values[2 + CHAT_COLUMNS.findIndex((c) => c[1] === "count")]) > Number(data.count)) return true;
  if (known || (waiting && !reachable)) {
    write(old.sheet, old.row, when.concat(cells));
    return true;
  }
  add(tab(reachable ? WITH_CONTACT : NO_CONTACT), when.concat(cells));
  if (waiting) waiting.sheet.deleteRow(waiting.row);
  return true;
}
function findChat(name, id) {
  const sheet = tab(name);
  const last = sheet.getLastRow();
  if (last < 2) return null;
  const width = CHAT_COLUMNS.length + 2;
  const at = sheet.getRange(2, width, last - 1, 1).getValues().findIndex((r) => String(r[0]) === id);
  return at < 0 ? null : { sheet, row: at + 2, values: sheet.getRange(at + 2, 1, 1, width).getValues()[0].map(String) };
}

function add(sheet, values) {
  const row = sheet.getLastRow() + 1;
  if (row > sheet.getMaxRows()) sheet.insertRowsAfter(sheet.getMaxRows(), 100);
  write(sheet, row, values);
}
function write(sheet, row, values) {
  // Always plain text: phone numbers keep their +, and nothing a visitor types can run as a formula.
  const safe = values.map((v) => (/^[=+\-@\t\r]/.test(v) ? "'" + v : v));
  sheet.getRange(row, 1, 1, safe.length).setNumberFormat("@").setWrap(true).setVerticalAlignment("top").setValues([safe]);
}
function stamp(date) {
  return [Utilities.formatDate(date, TIME_ZONE, "yyyy-MM-dd"), Utilities.formatDate(date, TIME_ZONE, "hh:mm a")];
}
function text(value) {
  return value === undefined || value === null ? "" : String(value).trim().slice(0, 3000);
}
/** Stops a flood from filling the sheet. */
function tooMany() {
  const cache = CacheService.getScriptCache();
  const key = "minute-" + Math.floor(Date.now() / 60000);
  const count = Number(cache.get(key) || 0) + 1;
  cache.put(key, String(count), 120);
  return count > 90;
}
function json(body) {
  return ContentService.createTextOutput(JSON.stringify(body)).setMimeType(ContentService.MimeType.JSON);
}
