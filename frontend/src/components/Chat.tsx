import { useEffect, useRef, useState } from "react";
import { Send, X, RotateCcw, Minus } from "lucide-react";
import { useTranslation } from "react-i18next";
import { site, track } from "../data/site";
import { services, serviceGroups } from "../data/services";
import type { Context as AssistantContext } from "../assistant/engine";
import FloatingActions, { Bot3D } from "./FloatingActions";
type Message = { role: "user" | "assistant"; content: string };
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
      setMessages((m) => [...m, { role: "assistant", content: data.reply }]);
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
          aria-label={t("assistant")}
        >
          <div className="chat-header">
            <span className="chat-brand" aria-hidden="true">
              <img src="/brand/cloudlight-mark.webp" alt="" />
            </span>
            <div>
              <strong>{t("assistant")}</strong>
              <small>{t("chatOffline")}</small>
            </div>
            <div>
              <button
                className="icon-button"
                aria-label={t("clear")}
                disabled={loading}
                onClick={() => {
                  setMessages([]);
                  setTyping(false);
                  setHello("thinking");
                  setChips([]);
                  context.current = undefined;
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
                aria-label={t("close")}
                onClick={close}
              >
                <X size={18} />
              </button>
            </div>
          </div>
          <div className="chat-messages" role="log" aria-live="polite">
            {hello === "thinking" ? (
              <Dots label={t("thinking")} />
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
                  <Text>{m.content}</Text>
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
              <div className="chat-suggestions chat-replies" role="group" aria-label={t("chatIdeas")}>
                {chips.map((c) => (
                  <button key={c} onClick={() => send(c)}>
                    {c}
                  </button>
                ))}
              </div>
            )}
            {loading && <Dots label={t("thinking")} />}
            {error && (
              <div role="alert">
                <p className="chat-bubble">{t("chatError")}</p>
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
              aria-label={t("chatPlaceholder")}
              placeholder={t("chatPlaceholder")}
              autoComplete="off"
            />
            <button
              disabled={loading || !input.trim()}
              type="submit"
              aria-label={t("chatSend")}
            >
              <Send size={19} />
            </button>
          </form>
          <p className="chat-note">{t("fees")}</p>
        </div>
      )}
    </>
  );
}
