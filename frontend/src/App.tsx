import { Suspense, lazy, useEffect } from "react";
import { Routes, Route, useLocation } from "react-router-dom";
import { Header, Footer } from "./components/Layout";
import Home from "./pages/Home";
import Analytics from "./components/Analytics";
import AgentTools from "./components/AgentTools";
import SmoothScroll from "./motion/SmoothScroll";
import BrandLoader from "./components/BrandLoader";
import { site } from "./data/site";
import { findHire, findService } from "./data/services";
const Pages = lazy(() => import("./pages/Pages"));
const Contact = lazy(() => import("./pages/Contact"));
const Chat = lazy(() => import("./components/Chat"));
export default function App() {
  const location = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
    const [, section, slug] = location.pathname.split("/");
    const known =
      section === "services" && slug
        ? findService(slug)?.title
        : section === "hire" && slug
          ? findHire(slug) && `Hire ${findHire(slug)!.title}`
          : ({ "it-staffing": "IT staffing", services: "Technology services" } as Record<string, string>)[section];
    const name =
      location.pathname === "/"
        ? "Technology services and training"
        : known ?? location.pathname
            .split("/")
            .filter(Boolean)
            .at(-1)!
            .replaceAll("-", " ");
    document.title = `${name.charAt(0).toUpperCase() + name.slice(1)} | CloudLight Solutions`;
    const training = /^\/(courses|how-we-teach|projects|career-support|trainers|testimonials)/.test(location.pathname);
    const description = training
      ? `${name} at CloudLight Solutions. Practical Salesforce, MERN Stack, UI/UX and Python training, real projects, mentor guidance and career preparation.`
      : `${name} at CloudLight Solutions. Salesforce, ServiceNow, ServiceMax, CRM and ERP advisory, full stack development, quality engineering, IT staffing and corporate training from one CloudLight team.`;
    for (const [attr, key, value] of [
      ["name", "description", description],
      ["property", "og:title", document.title],
      ["property", "og:description", description],
      ["property", "og:url", `${site.url}${location.pathname}`],
      ["property", "og:type", "website"],
      ["name", "twitter:card", "summary"],
      ["name", "twitter:title", document.title],
      ["name", "twitter:description", description],
    ]) {
      let el = document.head.querySelector(`meta[${attr}="${key}"]`);
      if (!el) {
        el = document.createElement("meta");
        el.setAttribute(attr, key);
        document.head.appendChild(el);
      }
      el.setAttribute("content", value);
    }
    let canonical = document.head.querySelector('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement("link");
      canonical.setAttribute("rel", "canonical");
      document.head.appendChild(canonical);
    }
    canonical.setAttribute("href", `${site.url}${location.pathname}`);
  }, [location.pathname]);
  return (
    <>
      <BrandLoader />
      <SmoothScroll />
      <Header />
      <main id="main" tabIndex={-1}>
        <Suspense
          fallback={
            <div className="page-loading" role="status">
              Loading your learning path…
            </div>
          }
        >
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="*" element={<Pages />} />
          </Routes>
        </Suspense>
      </main>
      <Footer />
      <Analytics />
      <AgentTools />
      <Suspense fallback={null}>
        <Chat />
      </Suspense>
    </>
  );
}
