import { forwardRef, useEffect, useState } from "react";
import { Mail, X } from "lucide-react";
import { useTranslation } from "react-i18next";
import { site, track } from "../data/site";
import { playChime } from "../motion/chime";

/** A small CSS 3D robot. `wave` lifts and waves its right hand. */
export function Bot3D({ wave = false, size = 1 }: { wave?: boolean; size?: number }) {
  return (
    <span className={`bot3d ${wave ? "is-waving" : ""}`} style={{ "--s": size } as never} aria-hidden="true">
      <span className="bot3d-antenna" />
      <span className="bot3d-head">
        <span className="bot3d-visor">
          <i />
          <i />
        </span>
        <span className="bot3d-mouth" />
      </span>
      <span className="bot3d-body" />
      <span className="bot3d-arm left" />
      <span className="bot3d-arm right">
        <span className="bot3d-hand" />
      </span>
    </span>
  );
}

const GREETED = "cloudlight-greeted";
const HELLO_AFTER = 2000;
const HELLO_FOR = 2000;

const FloatingActions = forwardRef<HTMLButtonElement, { onOpenChat: () => void }>(function FloatingActions(
  { onOpenChat },
  ref,
) {
  const { t } = useTranslation();
  // The hello bubble, the unread "1" it leaves behind, and the dismissed hover card.
  const [hello, setHello] = useState(false);
  const [held, setHeld] = useState(false);
  const [unread, setUnread] = useState(false);
  const [cardClosed, setCardClosed] = useState(false);
  // Phones: tuck the buttons away while scrolling down so they don't cover
  // what you're reading; they slide back as soon as you scroll up.
  const [tucked, setTucked] = useState(false);
  useEffect(() => {
    const phone = matchMedia("(max-width: 767px)");
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      if (!phone.matches) setTucked(false);
      else if (y > last + 6 && y > 200) setTucked(true);
      else if (y < last - 6) setTucked(false);
      last = y;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  // First visit only: say hello once, two seconds in.
  useEffect(() => {
    try {
      if (localStorage.getItem(GREETED)) return;
    } catch {
      return;
    }
    const show = window.setTimeout(() => {
      setHello(true);
      setUnread(true);
      playChime();
      try {
        localStorage.setItem(GREETED, "1");
      } catch {
        /* storage unavailable */
      }
    }, HELLO_AFTER);
    return () => window.clearTimeout(show);
  }, []);
  // It leaves by itself, but waits while someone is pointing at it.
  useEffect(() => {
    if (!hello || held) return;
    const hide = window.setTimeout(() => setHello(false), HELLO_FOR);
    return () => window.clearTimeout(hide);
  }, [hello, held]);
  function openChat() {
    setHello(false);
    setUnread(false);
    onOpenChat();
  }
  return (
    <div className={`floating-actions ${tucked && !hello ? "is-tucked" : ""}`}>
      <div className="fab">
        <a className="float-action fab-phone" href={`mailto:${site.email}`} aria-label={t("email")} onClick={() => track("email_click")}>
          <Mail size={19} />
        </a>
        <div className="fab-card" role="tooltip">
          <span className="fab-art ring" aria-hidden="true">
            <Mail size={22} />
          </span>
          <div>
            <strong>Email us</strong>
            <span>{site.email}</span>
          </div>
        </div>
      </div>
      <div
        className={`fab fab-bot ${hello ? "is-hello" : ""} ${cardClosed ? "is-closed" : ""}`}
        onMouseEnter={() => setCardClosed(false)}
      >
        <button
          ref={ref}
          className="float-action chat-trigger"
          aria-label={t("chat")}
          onClick={openChat}
        >
          <Bot3D />
          {unread && (
            <span className="fab-badge" aria-hidden="true">
              1
            </span>
          )}
        </button>
        <div role="status">
          {hello && (
            <div
              className="fab-hello"
              onMouseEnter={() => setHeld(true)}
              onMouseLeave={() => setHeld(false)}
              onFocus={() => setHeld(true)}
              onBlur={() => setHeld(false)}
            >
              <button type="button" className="fab-hello-text" onClick={openChat}>
                {t("chatHello")}
              </button>
              <button
                type="button"
                className="fab-hello-close"
                aria-label={t("close")}
                onClick={() => {
                  setHello(false);
                  setHeld(false);
                  setUnread(false);
                }}
              >
                <X size={16} />
              </button>
            </div>
          )}
        </div>
        <div className="fab-card fab-greeter">
          <button type="button" className="fab-close" aria-label="Dismiss" onClick={() => setCardClosed(true)}>
            <X size={14} />
          </button>
          <span className="fab-greeter-bot">
            <Bot3D wave size={1.6} />
          </span>
          <div>
            <strong>Hi there</strong>
            <span>I'm the CloudLight assistant. Want to continue chatting here?</span>
            <div className="fab-greeter-actions">
              <button
                type="button"
                onClick={openChat}
              >
                Yes, chat here
              </button>
              <a href={`mailto:${site.email}`} onClick={() => track("email_click")}>
                Email us
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
});
export default FloatingActions;
