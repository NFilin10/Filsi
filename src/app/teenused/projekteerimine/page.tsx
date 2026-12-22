import { ServicePage, serviceMetadata } from "@/components/service/service-page";
import { design } from "@/content/design";

export const metadata = serviceMetadata(design, "Elektripaigaldiste projekteerimine | Filsi OÜ");

export default function DesignPage() {
  return <ServicePage service={design} />;
}
