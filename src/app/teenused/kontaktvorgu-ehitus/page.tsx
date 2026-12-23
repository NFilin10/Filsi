import { ServicePage, serviceMetadata } from "@/components/service/service-page";
import { contactNetwork } from "@/content/contact-network";

export const metadata = serviceMetadata(contactNetwork, "Raudtee kontaktvõrgu ehitus, hooldus ja remont | Filsi OÜ");

export default function ContactNetworkPage() {
  return <ServicePage service={contactNetwork} />;
}
