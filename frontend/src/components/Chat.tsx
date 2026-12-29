import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, Send, X, RotateCcw, Minus } from "lucide-react";
import { useTranslation } from "react-i18next";
import { site, track } from "../data/site";
import { services, serviceGroups } from "../data/services";
import type { Context as AssistantContext, Link, Picture, Turn } from "../assistant/engine";
import { saveChat } from "../assistant/save";
import FloatingActions, { Bot3D } from "./FloatingActions";
type Message = { role: "user" | "assistant"; content: string; images?: Picture[]; link?: Link };
/** The assistant runs in the browser; it's only downloaded when the chat is opened. */
const assistant = () => import("../assistant/engine");
/** Reading and typing time, so an answer doesn't appear the instant you press Enter. */
const pause = (reply: string) => Math.min(1800, 700 + reply.length * 4);
/** Email addresses in a reply become links. */
function Text({ children }: { children: string }) {
  return children.split(/([\w.+-]+@[\w-]+\.[a-z]+)/g).map((part, i) =>
    i % 2 ? (
      <a key={i} href={`mailto:${part}`} onClick={() => track("email_click")}>
        {part}
      </a>
    ) : (
      part
    ),
  );
}
/** Pictures and the "open" button that belong to a reply. */
function Extras({ images, link, onLoad }: { images?: Picture[]; link?: Link; onLoad: () => void }) {
  if (!images?.length && !link) return null;
  return (
    <div className="chat-extras">
      {images?.map((p) => (
        <a key={p.src} href={p.href ?? p.src} target="_blank" rel="noopener noreferrer" onClick={() => track("chat_picture")}>
          <img src={p.src} alt={p.alt} width={p.width} height={p.height} onLoad={onLoad} />
          <small>{p.caption}</small>
        </a>
      ))}
      {link && (
        <a className="chat-link" href={link.href} target="_blank" rel="noopener noreferrer" onClick={() => track("chat_link")}>
          {link.label}
          <ArrowUpRight size={15} aria-hidden="true" />
        </a>
      )}
    </div>
  );
}
const Dots = ({ label }: { label: string }) => (
  <p className="chat-bubble chat-typing" role="status" aria-label={label}>
    <i />
    <i />
    <i />
  </p>
);
/** Writes a reply out a few letters at a time. Screen readers get the whole text at once. */
function Typed({ text, onStep, onDone }: { text: string; onStep: () => void; onDone: () => void }) {
  const [shown, setShown] = useState(0);
  const calls = useRef({ onStep, onDone });
  calls.current = { onStep, onDone };
  useEffect(() => {
    const letters = Array.from(text);
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      calls.current.onDone();
      return;
    }
    // About 45 letters a second, but a long answer never takes more than 2.5 seconds.
    const total = Math.min(2500, letters.length * 22);
    const start = performance.now();
    const timer = window.setInterval(() => {
      const part = Math.min(1, (performance.now() - start) / total);
      setShown(Math.ceil(part * letters.length));
      calls.current.onStep();
      if (part === 1) {
        window.clearInterval(timer);
        calls.current.onDone();
      }
    }, 30);
    return () => window.clearInterval(timer);
  }, [text]);
  return (
    <>
      <span className="chat-full-text">{text}</span>
      <span aria-hidden="true">
        {Array.from(text).slice(0, shown).join("")}
        <i className="chat-caret" />
      </span>
    </>
  );
}
export default function Chat() {
  const { t, i18n } = useTranslation();
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);
  // The hello and the newest reply are typed out; older ones are simply shown.
  const [hello, setHello] = useState<"thinking" | "typing" | "done">("thinking");
  const [typing, setTyping] = useState(false);
  const [chips, setChips] = useState<string[]>([]);
  const context = useRef<AssistantContext | undefined>(undefined);
  // A language asked for in the chat changes the chat only; the menu at the top changes both.
  const [spoken, setSpoken] = useState<string>();
  const say = i18n.getFixedT(spoken ?? i18n.language);
  useEffect(() => {
    setSpoken(undefined);
    if (context.current) context.current = { ...context.current, lang: undefined };
  }, [i18n.language]);
  // What gets saved for the team: one record per chat, sent again only when it has grown.
  const log = useRef({ id: "", startedAt: "", phone: "", email: "", other: "", count: 0, saved: 0, private: false });
  const turns = useRef<Turn[]>([]);
  async function save(closing = true) {
    const l = log.current;
    if (l.private || !l.id || l.count <= l.saved) return true;
    const count = l.count;
    const { summarise } = await assistant();
    const summary = summarise(turns.current);
    const reachable = l.phone || l.email || l.other;
    // Only "hi" and "bye", with no way to reach them: nothing the team could use.
    if (!summary && !reachable) return true;
    const language = spoken ?? i18n.language;
    const ok = await saveChat(
      {
        id: l.id,
        startedAt: l.startedAt,
        name: context.current?.name ?? "",
        phone: l.phone,
        email: l.email,
        other: l.other,
        topic: summary?.topic ?? "",
        asked: summary?.asked ?? "Only shared contact details",
        replied: summary?.replied ?? "",
        count,
        page: location.pathname,
        language: new Intl.DisplayNames(["en"], { type: "language" }).of(language) ?? language,
      },
      closing,
    );
    if (ok) l.saved = Math.max(l.saved, count);
    return ok;
  }
  const saveNow = useRef(save);
  saveNow.current = save;
  useEffect(() => {
    const leaving = () => document.visibilityState === "hidden" && void saveNow.current();
    document.addEventListener("visibilitychange", leaving);
    return () => document.removeEventListener("visibilitychange", leaving);
  }, []);
  useEffect(() => {
    if (!open) void saveNow.current();
  }, [open]);
  const end = useRef<HTMLDivElement>(null);
  const field = useRef<HTMLInputElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  // Goes up with every message, so a late reply is dropped after leaving the page.
  const latest = useRef(0);
  const follow = () => {
    end.current?.scrollIntoView({ block: "nearest" });
  };
  useEffect(follow, [messages, loading, open, chips, error, typing, hello]);
  useEffect(() => {
    if (!open || hello !== "thinking") return;
    const timer = window.setTimeout(() => setHello("typing"), 900);
    return () => window.clearTimeout(timer);
  }, [open, hello]);
  useEffect(() => () => void latest.current++, []);
  useEffect(() => {
    if (open) assistant().catch(() => {});
  }, [open]);
  useEffect(() => {
    if (!open) return;
    field.current?.focus();
    const mobile = matchMedia("(max-width:767px)").matches;
    const previous = document.body.style.overflow;
    if (mobile) document.body.style.overflow = "hidden";
    function key(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setOpen(false);
        trigger.current?.focus();
      }
      if (e.key === "Tab") {
        const nodes = panel.current?.querySelectorAll<HTMLElement>(
          "button:not(:disabled),a,input:not(:disabled)",
        );
        if (!nodes?.length) return;
        const first = nodes[0],
          last = nodes[nodes.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    }
    // Keep the wheel inside the chat: only the message list may scroll.
    const box = panel.current;
    function wheel(e: WheelEvent) {
      const list = (e.target as HTMLElement).closest<HTMLElement>(".chat-messages");
      if (!list || list.scrollHeight <= list.clientHeight) e.preventDefault();
    }
    box?.addEventListener("wheel", wheel, { passive: false });
    window.addEventListener("keydown", key);
    return () => {
      box?.removeEventListener("wheel", wheel);
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", key);
    };
  }, [open]);
  async function send(text = input) {
    if (!text.trim() || loading) return;
    const history = messages.slice(-20);
    setMessages((m) => [...m, { role: "user", content: text.trim() }]);
    setInput("");
    if (!log.current.id) log.current = { ...log.current, id: crypto.randomUUID?.() ?? "", startedAt: new Date().toISOString() };
    log.current.count++;
    setHello("done");
    setTyping(false);
    setLoading(true);
    setChips([]);
    setError(false);
    track("chat_message");
    const turn = ++latest.current;
    try {
      const { answer } = await assistant();
      const data = answer({ message: text, language: i18n.language, history, context: context.current });
      await new Promise((done) => setTimeout(done, pause(data.reply)));
      if (turn !== latest.current) return;
      context.current = data.context;
      setSpoken(data.context.lang);
      // Someone in crisis should not end up in a sales list.
      if (data.intent === "distress") log.current.private = true;
      let reply = data.reply;
      if (data.contact) {
        log.current.phone = data.contact.phone ?? log.current.phone;
        log.current.email = data.contact.email ?? log.current.email;
        log.current.other = data.contact.other ?? log.current.other;
        // Only say "passed on" when it really was.
        if (!(await save(false))) reply = i18n.getFixedT(data.context.lang ?? i18n.language)("chatSaveFailed");
        if (turn !== latest.current) return;
      }
      log.current.count++;
      const { heard, lang, topic } = data.context;
      // The team reads the summary in English, whichever language the chat was in.
      turns.current = [...turns.current, { asked: text, intent: data.intent, topic, reply: (lang || i18n.language !== "en") && heard ? heard : data.reply }].slice(-60);
      // Their name comes just after their number: keep the row complete straight away.
      if (data.intent === "name" && (log.current.phone || log.current.email || log.current.other)) void save(false);
      setMessages((m) => [...m, { role: "assistant", content: reply, images: data.images, link: data.link }]);
      setTyping(true);
      setChips(data.suggestions);
    } catch {
      setError(true);
    } finally {
      if (turn === latest.current) {
        setLoading(false);
        field.current?.focus();
      }
    }
  }
  function close() {
    setOpen(false);
    trigger.current?.focus();
  }
  return (
    <>
      {!open && (
        <FloatingActions
          ref={trigger}
          onOpenChat={() => {
            setOpen(true);
            track("chat_open");
          }}
        />
      )}
      {open && (
        <div
          ref={panel}
          className="chat-panel"
          role="dialog"
          aria-modal="true"
          aria-label={say("assistant")}
          lang={spoken ?? i18n.language}
        >
          <div className="chat-header">
            <span className="chat-brand" aria-hidden="true">
              <img src="/brand/cloudlight-mark.webp" alt="" />
            </span>
            <div>
              <strong>{say("assistant")}</strong>
              <small>{say("chatOffline")}</small>
            </div>
            <div>
              <button
                className="icon-button"
                aria-label={say("clear")}
                disabled={loading}
                onClick={() => {
                  void save();
                  log.current = { id: "", startedAt: "", phone: "", email: "", other: "", count: 0, saved: 0, private: false };
                  turns.current = [];
                  setMessages([]);
                  setTyping(false);
                  setHello("thinking");
                  setChips([]);
                  context.current = undefined;
                  setSpoken(undefined);
                  setError(false);
                }}
              >
                <RotateCcw size={16} />
              </button>
              <button
                className="icon-button"
                aria-label="Minimise"
                onClick={close}
              >
                <Minus size={18} />
              </button>
              <button
                className="icon-button"
                aria-label={say("close")}
                onClick={close}
              >
                <X size={18} />
              </button>
            </div>
          </div>
          <div className="chat-messages" role="log" aria-live="polite">
            {hello === "thinking" ? (
              <Dots label={say("thinking")} />
            ) : (
              <div className="chat-bubble">
                {hello === "typing" ? (
                  <Typed text={t("assistantWelcome")} onStep={follow} onDone={() => setHello("done")} />
                ) : (
                  t("assistantWelcome")
                )}
              </div>
            )}
            {messages.map((m, i) => (
              <div className={`chat-bubble ${m.role}`} key={i}>
                {typing && i === messages.length - 1 && m.role === "assistant" ? (
                  <Typed text={m.content} onStep={follow} onDone={() => setTyping(false)} />
                ) : (
                  <>
                    <Text>{m.content}</Text>
                    <Extras images={m.images} link={m.link} onLoad={follow} />
                  </>
                )}
              </div>
            ))}
            {!messages.length && hello === "done" && (
              <div className="chat-suggestions">
                {serviceGroups.map((group) => (
                  <div key={group} role="group" aria-label={group}>
                    <small>{group}</small>
                    {services
                      .filter((s) => s.group === group)
                      .map((s) => (
                        <button key={s.slug} onClick={() => send(s.title)}>
                          {s.title}
                        </button>
                      ))}
                  </div>
                ))}
              </div>
            )}
            {!loading && !typing && chips.length > 0 && (
              <div className="chat-suggestions chat-replies" role="group" aria-label={say("chatIdeas")}>
                {chips.map((c) => (
                  <button key={c} onClick={() => send(c)}>
                    {c}
                  </button>
                ))}
              </div>
            )}
            {loading && <Dots label={say("thinking")} />}
            {error && (
              <div role="alert">
                <p className="chat-bubble">{say("chatError")}</p>
                <div className="chat-contact">
                  <a href={`mailto:${site.email}`}>{site.email}</a>
                </div>
              </div>
            )}
            <div ref={end} />
          </div>
          <form
            className="chat-form"
            onSubmit={(e) => {
              e.preventDefault();
              send();
            }}
          >
            <input
              ref={field}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              maxLength={1500}
              aria-label={say("chatPlaceholder")}
              placeholder={say("chatPlaceholder")}
              autoComplete="off"
            />
            <button
              disabled={loading || !input.trim()}
              type="submit"
              aria-label={say("chatSend")}
            >
              <Send size={19} />
            </button>
          </form>
          <p className="chat-note">
            {say("chatSaved")} <a href="/privacy">{say("privacy")}</a>
          </p>
        </div>
      )}
    </>
  );
}
