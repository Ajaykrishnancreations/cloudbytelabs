import { useTranslation } from "react-i18next";
import { Button } from "../components/UI";

export default function NotFound() {
  const { t } = useTranslation();
  return (
    <section className="container not-found">
      <span>404</span>
      <h1>{t("notFound")}</h1>
      <p>{t("notFoundBody")}</p>
      <Button to="/">{t("back")}</Button>
    </section>
  );
}
