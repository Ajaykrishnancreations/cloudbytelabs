import type { LucideIcon } from "lucide-react";
import {
  Check,
  Cloud,
  Code2,
  FlaskConical,
  GraduationCap,
  Headphones,
  Scale,
  Users,
  Wrench,
} from "lucide-react";
import servicesJson from "../../../shared/services.json";
import agencyJson from "../../../shared/agency.json";

type QA = { q: string; a: string };
/** One card in the three-gate screening visual (ArchVisual). */
export type GateCard = { title: string; text: string; tags: string[] };
export type Service = {
  slug: string;
  title: string;
  short: string;
  group: string;
  tagline: string;
  tags: string[];
  intro?: string;
  role?: string;
  chips?: string[];
  offers?: { title: string; text: string; tags: string[] }[];
  faqs?: QA[];
  gate?: GateCard[];
};
export const services = servicesJson as Service[];
export const findService = (slug: string) => services.find((s) => s.slug === slug);
export const serviceGroups = [...new Set(services.map((s) => s.group))];

/** Shared agency content. Items with `placeholder: true` describe typical work, not named clients. */
export const agency = agencyJson;

/** One icon per service, keyed by slug (same order as shared/services.json). */
export const serviceIcons: Record<string, LucideIcon> = {
  salesforce: Cloud,
  servicenow: Headphones,
  servicemax: Wrench,
  "crm-erp-advisory": Scale,
  "full-stack": Code2,
  "quality-engineering": FlaskConical,
  "it-staffing": Users,
  "corporate-training": GraduationCap,
};
export const serviceIcon = (slug: string) => serviceIcons[slug] ?? Check;

/** Where each service's page lives. */
export const servicePath = (slug: string) =>
  slug === "it-staffing" ? "/it-staffing" : `/services/${slug}`;

import hireJson from "../../../shared/hire.json";
export type HireRole = (typeof hireJson)[number];
/** Hire-talent role families (only the practices we offer). */
export const hire: HireRole[] = hireJson;
export const findHire = (slug: string) => hire.find((h) => h.slug === slug);
export const hirePath = (slug: string) => `/hire/${slug}`;
