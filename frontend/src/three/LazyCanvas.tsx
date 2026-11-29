import { Component, Suspense, useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";

let webgl: boolean | null = null;
export function hasWebGL() {
  if (webgl !== null) return webgl;
  try {
    const c = document.createElement("canvas");
    webgl = !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    webgl = false;
  }
  return webgl;
}
export const isNarrow = () =>
  typeof window !== "undefined" && window.innerWidth < 768;
export const prefersReduced = () =>
  typeof window !== "undefined" &&
  matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * Resolves once the page has loaded and the main thread is idle. WebGL scenes
 * (and the ~250 kB 3D library) wait for this so they never compete with the
 * page's first paint or the main bundle.
 */
let pageIdle: Promise<void> | null = null;
function whenPageIdle() {
  pageIdle ??= new Promise<void>((resolve) => {
    const idle = () =>
      "requestIdleCallback" in window
        ? requestIdleCallback(() => resolve(), { timeout: 1200 })
        : setTimeout(resolve, 150);
    if (document.readyState === "complete") idle();
    else addEventListener("load", idle, { once: true });
  });
  return pageIdle;
}

class Boundary extends Component<
  { fallback: ReactNode; children: ReactNode },
  { failed: boolean }
> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

/**
 * Mounts a (lazy) WebGL scene only while its box is near the viewport and
 * unmounts it when far away, so only a couple of contexts ever exist. Shows
 * `fallback` without WebGL or if the scene throws.
 */
export default function LazyCanvas({
  children,
  className = "",
  fallback = null,
  margin = "250px 0px",
  eager = false,
}: {
  children: ReactNode;
  className?: string;
  fallback?: ReactNode;
  margin?: string;
  eager?: boolean;
}) {
  const host = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(eager);
  const [supported] = useState(hasWebGL);
  const [idle, setIdle] = useState(false);
  useEffect(() => {
    let live = true;
    whenPageIdle().then(() => live && setIdle(true));
    return () => {
      live = false;
    };
  }, []);
  useEffect(() => {
    const el = host.current;
    if (!el || !supported) return;
    const io = new IntersectionObserver(([e]) => setNear(e.isIntersecting), {
      rootMargin: margin,
    });
    io.observe(el);
    return () => io.disconnect();
  }, [margin, supported]);
  return (
    <div ref={host} className={`lazy-canvas ${className}`} aria-hidden="true">
      {!supported ? (
        fallback
      ) : !near ? null : idle ? (
        <Boundary fallback={fallback}>
          <Suspense fallback={fallback}>{children}</Suspense>
        </Boundary>
      ) : (
        fallback
      )}
    </div>
  );
}
