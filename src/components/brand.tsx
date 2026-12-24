import Image from "next/image";
import {useTranslations} from "next-intl";
import {Link} from "@/i18n/navigation";


export function Brand() {
  const t = useTranslations("brand");
  return (
    <Link className="brand" href="/" aria-label={t("homeLink")}>
      <Image src="/media/filsi-logo.png" alt={t("logoAlt")} width={177} height={57} unoptimized />
    </Link>
  );
}
