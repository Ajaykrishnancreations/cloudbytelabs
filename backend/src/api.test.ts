import { test, after, before } from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { app } from "./app.js";
import services from "../../shared/services.json" with { type: "json" };
import type { Server } from "node:http";
let server: Server;
let base: string;
let directory: string;
before(async () => {
  directory = await mkdtemp(join(tmpdir(), "cloudbyte-test-"));
  process.env.DATA_DIR = directory;
  delete process.env.MONGODB_URI;
  delete process.env.AI_API_KEY;
  server = app.listen(0, "127.0.0.1");
  await new Promise<void>((r) => server.once("listening", r));
  const a = server.address();
  base = `http://127.0.0.1:${typeof a === "object" && a ? a.port : 0}`;
});
after(async () => {
  await new Promise<void>((resolve, reject) =>
    server.close((e) => (e ? reject(e) : resolve())),
  );
  await rm(directory, { recursive: true, force: true });
});
const lead = {
  name: "Test Learner",
  email: "learner@example.com",
  phone: "6382124970",
  course: "salesforce",
  profileType: "student",
  preferredTime: "evening",
  message: "Test enquiry",
  source: "test",
  consent: true,
  website: "",
};
function post(path: string, data: unknown, origin?: string) {
  return fetch(`${base}${path}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(origin ? { Origin: origin } : {}),
    },
    body: JSON.stringify(data),
  });
}
test("contact request persists a validated lead with timestamp", async () => {
  const res = await post("/api/contact", lead);
  assert.equal(res.status, 201);
  const body = await res.json();
  const saved = JSON.parse(
    (await readFile(join(directory, "leads.jsonl"), "utf8")).trim(),
  );
  assert.equal(saved.id, body.id);
  assert.equal(saved.course, "salesforce");
  assert.ok(saved.createdAt);
  assert.equal(saved.website, undefined);
});
test("rejects invalid input, missing consent and honeypot", async () => {
  for (const patch of [
    { email: "invalid" },
    { phone: "123" },
    { consent: false },
    { website: "spam.example" },
  ]) {
    const res = await post("/api/contact", { ...lead, ...patch });
    assert.equal(res.status, 400);
  }
});
test("business enquiries need no phone, course enquiries do", async () => {
  const business = {
    kind: "discovery",
    name: "Test Buyer",
    email: "buyer@example.com",
    company: "Example Ltd",
    topic: "salesforce",
    message: "We need help with Sales Cloud.",
    source: "test",
    consent: true,
    website: "",
  };
  assert.equal((await post("/api/contact", business)).status, 201);
  assert.equal((await post("/api/contact", { ...lead, phone: "" })).status, 400);
  assert.equal(
    (await post("/api/contact", { ...business, kind: "question", message: "" })).status,
    400,
  );
});
test("blocks untrusted browser origins", async () => {
  const r = await post("/api/contact", lead, "https://untrusted.example");
  assert.equal(r.status, 403);
});
test("saves a chat with the enquiries and rejects bad ones", async () => {
  const chat = { id: "7d9f3c1e-4b52-4c1c-9a55-0a4f0e6f7a11", startedAt: new Date().toISOString(), phone: "+91 98765 43210", asked: "1. crm", replied: "1. Yes, we have our own CRM.", count: 2 };
  assert.equal((await post("/api/chats", chat)).status, 201);
  const saved = (await readFile(`${process.env.DATA_DIR}/chats.jsonl`, "utf8")).trim().split("\n").map((l) => JSON.parse(l));
  assert.equal(saved.at(-1).phone, chat.phone);
  assert.equal((await post("/api/chats", { ...chat, id: "x" })).status, 400);
  assert.equal((await post("/api/chats", { ...chat, count: 0 })).status, 400);
});
test("unknown course and API routes are 404", async () => {
  assert.equal((await fetch(`${base}/api/courses/missing`)).status, 404);
  assert.equal((await fetch(`${base}/api/missing`)).status, 404);
});
