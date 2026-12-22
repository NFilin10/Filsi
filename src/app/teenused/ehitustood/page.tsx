import { ServicePage, serviceMetadata } from "@/components/service/service-page";
import { construction } from "@/content/construction";

export const metadata = serviceMetadata(construction, "Ehitustööd elektritaristu rajamisel | Filsi OÜ");

export default function ConstructionPage() {
  return <ServicePage service={construction} />;
}
