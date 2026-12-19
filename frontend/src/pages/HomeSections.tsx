import {
  Approach,
  ClosingCta,
  Engagements,
  Faq,
  Models,
  Outcomes,
  PlatformStrip,
  Problems,
  Sectors,
  ServiceCatalogue,
  Staffing,
} from "../components/Agency";
import { agency } from "../data/services";

/** Everything below the home intro (lazy-loaded chunk). */
export default function HomeSections() {
  return (
    <>
      <PlatformStrip />
      <Problems />
      <ServiceCatalogue />
      <Staffing />
      <Outcomes />
      <Approach />
      <Engagements />
      <Sectors />
      <Models />
      <Faq items={agency.faqs} />
      <ClosingCta />
    </>
  );
}
