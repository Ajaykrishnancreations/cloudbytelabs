import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Check, ChevronRight } from "lucide-react";
import { Button } from "../components/UI";
import {
  Approach,
  ArchVisual,
  ClosingCta,
  Engagements,
  Faq,
  Models,
  Offers,
  Outcomes,
  Problems,
} from "../components/Agency";
import { agency, findService, services, servicePath } from "../data/services";
import NotFound from "./NotFound";

/** /services/:slug — one template for every service. */
export default function ServicePage({ slug }: { slug: string }) {
  const { t } = useTranslation();
  const service = findService(slug);
  if (!service) return <NotFound />;
  const chips = service.chips ?? service.tags;
  return (
    <>
      <section className="ag-hero">
        <div className="container ag-hero-grid">
          <div>
            <nav className="ag-crumbs" aria-label="Breadcrumb">
              <Link to="/">{t("home")}</Link>
              <ChevronRight size={14} />
              <Link to="/services">{t("servicesNav")}</Link>
              <ChevronRight size={14} />
              <span aria-current="page">{service.title}</span>
            </nav>
            <p className="intro-eyebrow">
              <span /> {service.group.toUpperCase()}
            </p>
            <h1 className="ag-hero-title">{service.title}</h1>
            <p className="intro-description">{service.intro ?? service.tagline}</p>
            <div className="hero-buttons">
              <Button to={`/contact?topic=${service.slug}`}>{t("introCta")}</Button>
              <Button secondary to="/contact?topic=case-studies">
                {t("agAskCases")}
              </Button>
            </div>
            <ul className="intro-points">
              {(["introPoint1", "introPoint2", "introPoint3"] as const).map((k) => (
                <li key={k}>
                  <Check size={16} />
                  {t(k)}
                </li>
              ))}
            </ul>
          </div>
          <ArchVisual role={service.role ?? `${service.title} specialist`} chips={chips} gate={service.gate} />
        </div>
      </section>
      <Problems />
      <Offers service={service} />
      <Outcomes />
      <Approach />
      <section className="container ag-ecosystem">
        <p className="eyebrow">{t("agEcosystem")}</p>
        <div>
          {services
            .filter((s) => s.slug !== service.slug)
            .map((s) => (
              <Link key={s.slug} to={servicePath(s.slug)}>
                {s.title}
              </Link>
            ))}
        </div>
      </section>
      <Engagements />
      <Models />
      <Faq
        items={[...(service.faqs ?? []), ...agency.faqs.slice(0, 3)]}
        title={t("agFaqServiceTitle", { name: service.title })}
      />
      <ClosingCta />
    </>
  );
}
