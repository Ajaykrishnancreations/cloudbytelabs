import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { ArrowUpRight } from "lucide-react";
import { Link } from "react-router-dom";
import { services, serviceIcon } from "../data/services";
import { scrollToElement } from "../motion/SmoothScroll";

/** /services — every service CloudLight offers, one anchored card each (/services#salesforce). */
export default function ServicesPage() {
  const { t } = useTranslation();
  const { hash } = useLocation();
  useEffect(() => {
    if (!hash) return;
    const el = document.getElementById(decodeURIComponent(hash.slice(1)));
    if (!el) return;
    const id = window.setTimeout(() => scrollToElement(el), 350);
    return () => window.clearTimeout(id);
  }, [hash]);
  return (
    <>
      <section className="page-hero">
        <div className="container">
          <p className="eyebrow">{t("servicesEyebrow")}</p>
          <h1>{t("servicesTitle")}</h1>
          <p>{t("servicesDescription")}</p>
        </div>
      </section>
      <section className="section container">
        <ul className="service-cards">
          {services.map((s) => {
            const Icon = serviceIcon(s.slug);
            return (
              <li
                key={s.slug}
                id={s.slug}
                className={hash === `#${s.slug}` ? "is-target" : ""}
              >
                <span className="service-card-icon">
                  <Icon size={24} strokeWidth={1.8} />
                </span>
                <h2>{s.title}</h2>
                <p>{s.tagline}</p>
                <div className="service-tags">
                  {s.tags.map((tag) => (
                    <span key={tag}>{tag}</span>
                  ))}
                </div>
                <Link
                  className="service-card-link"
                  to={`/contact?topic=${s.slug}`}
                >
                  {t("servicesAsk")}
                  <ArrowUpRight size={16} />
                </Link>
              </li>
            );
          })}
        </ul>
      </section>
    </>
  );
}
