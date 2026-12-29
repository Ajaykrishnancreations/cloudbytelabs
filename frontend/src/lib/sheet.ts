import { sheetUrl } from "../../../shared/config";

/**
 * Sends an enquiry or chat summary to the Google Sheet (scripts/google-sheet.gs).
 * Until its address is filled in, everything goes to our own small server instead.
 */
export async function send(kind: "contact" | "chats", server: object, sheet: object, closing = false): Promise<boolean> {
  try {
    const res = await fetch(sheetUrl || `/api/${kind}`, {
      method: "POST",
      // Google only accepts plain text from another website.
      headers: { "Content-Type": sheetUrl ? "text/plain;charset=utf-8" : "application/json" },
      body: JSON.stringify(sheetUrl ? sheet : server),
      credentials: sheetUrl ? "omit" : "same-origin",
      // Lets the last save finish while the page is closing.
      keepalive: closing,
      signal: closing ? undefined : AbortSignal.timeout(25000),
    });
    if (!res.ok) return false;
    return sheetUrl ? (await res.json()).ok === true : true;
  } catch {
    return false;
  }
}
