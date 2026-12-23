import { ServicePage, serviceMetadata } from "@/components/service/service-page";
import { interior } from "@/content/interior";

export const metadata = serviceMetadata(interior, "Sisetööd – hoonete elektritööd ja valgustus | Filsi OÜ");

export default function InteriorPage() {
  return <ServicePage service={interior} />;
}
