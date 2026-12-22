import { ServicePage, serviceMetadata } from "@/components/service/service-page";
import { substation } from "@/content/substation";

export const metadata = serviceMetadata(substation, "Alajaamade ehitus ja seadistamine | Filsi OÜ");

export default function SubstationPage() {
  return <ServicePage service={substation} />;
}
