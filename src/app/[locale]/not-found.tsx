import {getTranslations} from "next-intl/server";
import {Link} from "@/i18n/navigation";

export default async function NotFound() {
  const t = await getTranslations("notFound");
  return (
    <section className="site-width section-space">
      <h1>{t("title")}</h1>
      <Link className="button button-secondary mt-6" href="/">{t("backToHome")}</Link>
    </section>
  );
}
