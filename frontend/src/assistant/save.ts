/** Sends the chat to the same place as the contact form. Change this one file to save it somewhere else. */
type Log = {
  id: string;
  startedAt: string;
  name?: string;
  phone?: string;
  email?: string;
  topic?: string;
  page: string;
  language: string;
  messages: { role: "user" | "assistant"; content: string }[];
};
/** Card-length numbers never leave the browser. */
const clean = (text: string) => text.replace(/\b(?:\d[ -]?){15,18}\d\b/g, "[number removed]").slice(0, 1500);

export async function saveChat(log: Log): Promise<boolean> {
  const messages: Log["messages"] = [];
  let size = 0;
  for (const m of [...log.messages].reverse()) {
    const content = clean(m.content);
    size += new Blob([content]).size + 40;
    if (size > 18000 || messages.length === 80) break;
    messages.unshift({ role: m.role, content });
  }
  try {
    const res = await fetch("/api/chats", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...log, messages }),
      // Lets the last save finish while the page is closing.
      keepalive: true,
    });
    return res.ok;
  } catch {
    return false;
  }
}
