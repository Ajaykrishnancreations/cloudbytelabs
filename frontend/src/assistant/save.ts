import { send } from "../lib/sheet";

/** What the team gets about a chat: who, how to reach them, and a short summary. Never the whole chat. */
export type ChatRecord = {
  id: string;
  startedAt: string;
  name: string;
  phone: string;
  email: string;
  other: string;
  topic: string;
  asked: string;
  replied: string;
  count: number;
  page: string;
  language: string;
};
export const saveChat = (record: ChatRecord, closing: boolean) => send("chats", record, { type: "chat", ...record }, closing);
