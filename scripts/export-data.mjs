// Turns the saved enquiries and chats into two files that open in Excel. Run: npm run export
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
const dir = process.env.DATA_DIR || fileURLToPath(new URL("../backend/data/", import.meta.url));
const cell = (v) => {
  let s = String(v ?? "");
  // Stops Excel from running a visitor's text as a formula; phone numbers stay readable.
  if (/^[=@\t\r]|^[+-](?![\d ()-]+$)/.test(s)) s = `'${s}`;
  return `"${s.replaceAll('"', '""')}"`;
};
function sheet(from, to, columns, unique) {
  const file = `${dir}/${from}`;
  if (!existsSync(file)) return console.log(`No ${from} yet.`);
  let rows = readFileSync(file, "utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l));
  if (unique) rows = [...new Map(rows.map((r) => [r.id, r])).values()];
  const lines = [Object.keys(columns).map(cell), ...rows.map((r) => Object.values(columns).map((get) => cell(get(r))))];
  writeFileSync(`${dir}/${to}`, "\uFEFF" + lines.map((l) => l.join(",")).join("\r\n"), { mode: 0o600 });
  console.log(`${rows.length} saved to ${dir}${dir.endsWith("/") ? "" : "/"}${to}`);
}
sheet("leads.jsonl", "enquiries.csv", { Date: (r) => r.createdAt, Name: (r) => r.name, Phone: (r) => r.phone, Email: (r) => r.email, Company: (r) => r.company, Type: (r) => r.kind, Topic: (r) => (r.kind === "course" ? r.course : r.topic), Message: (r) => r.message });
sheet("chats.jsonl", "chats.csv", { Date: (r) => r.startedAt, Name: (r) => r.name, Phone: (r) => r.phone, Email: (r) => r.email, Topic: (r) => r.topic, Page: (r) => r.page, Chat: (r) => r.messages.map((m) => `${m.role === "user" ? "Visitor" : "Assistant"}: ${m.content}`).join("\n") }, true);
