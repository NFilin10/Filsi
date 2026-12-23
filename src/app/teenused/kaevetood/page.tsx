import { ServicePage, serviceMetadata } from "@/components/service/service-page";
import { excavation } from "@/content/excavation";

export const metadata = serviceMetadata(excavation, "Kaevetööd ja kaablitrasside rajamine | Filsi OÜ");

export default function ExcavationPage() {
  return <ServicePage service={excavation} />;
}
