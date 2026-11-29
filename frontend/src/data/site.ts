import rawCourses from "../../../shared/courses.json";
export const courses = rawCourses;
export const site = {
  email: import.meta.env.VITE_CONTACT_EMAIL || "info@cloudlightsolutions.com",
  address:
    import.meta.env.VITE_CONTACT_ADDRESS ||
    "123 Example Street, Chennai, Tamil Nadu",
  url: import.meta.env.VITE_SITE_URL || "https://cloudbytelabs.com",
};
export { default as faqs } from "../../../shared/faqs.json";
export const learningSteps = [
  "Choose your goal",
  "Get your learning roadmap",
  "Join live training",
  "Practise every concept",
  "Build assignments",
  "Develop real projects",
  "Receive code reviews",
  "Prepare your portfolio",
  "Mock interviews",
  "Career support",
];
export function track(event: string, parameters: Record<string, string> = {}) {
  window.dispatchEvent(
    new CustomEvent("cloudbyte:analytics", {
      detail: { event, ...parameters },
    }),
  );
  const w = window as typeof window & { gtag?: (...args: unknown[]) => void };
  w.gtag?.("event", event, parameters);
}
