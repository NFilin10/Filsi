import { ServicePage, serviceMetadata } from "@/components/service/service-page";
import { powerLines } from "@/content/power-lines";

export const metadata = serviceMetadata(powerLines, "Välisvõrkude ehitus, õhuliinid ja maakaablid | Filsi OÜ");

export default function PowerLinesPage() {
  return <ServicePage service={powerLines} />;
}
