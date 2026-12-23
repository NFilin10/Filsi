import { ServicePage, serviceMetadata } from "@/components/service/service-page";
import { maintenance } from "@/content/maintenance";

export const metadata = serviceMetadata(maintenance, "Elektripaigaldiste käit ja hooldus | Filsi OÜ");

export default function MaintenancePage() {
  return <ServicePage service={maintenance} />;
}
