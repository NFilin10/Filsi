import {notFound, permanentRedirect} from "next/navigation";
import {ServicePage} from "@/components/service/service-page";
import {construction} from "@/content/construction";
import {contactNetwork} from "@/content/contact-network";
import {design} from "@/content/design";
import {excavation} from "@/content/excavation";
import {interior} from "@/content/interior";
import {maintenance} from "@/content/maintenance";
import {powerLines} from "@/content/power-lines";
import {siteUrl} from "@/content/seo";
import {substation} from "@/content/substation";
import {getServices, servicePath} from "@/sanity/lib/content";
import {seoValues, siteMetadata} from "@/sanity/lib/metadata";

type Props = {params: Promise<{slug: string}>};

const scenes = new Map(
  [construction, contactNetwork, design, excavation, interior, maintenance, powerLines, substation]
    .map(({scene}) => [scene.animation as string, scene] as const),
);

async function findService(slug: string) {
  const {services} = await getServices();
  const current = services.find((service) => service.slug === slug);
  if (current) return current;

  const legacy = services.find((service) => service.sourceKey === servicePath(slug));
  if (legacy) permanentRedirect(legacy.href);
  notFound();
}

export async function generateMetadata({params}: Props) {
  const service = await findService((await params).slug);
  const seo = seoValues(service.copy.seo, {
    title: `${service.title} | Filsi OÜ`,
    description: service.copy.intro ?? service.summary,
    image: service.photo,
  });
  return siteMetadata(new URL(service.href, siteUrl).href, seo);
}

export default async function ServiceRoute({params}: Props) {
  const service = await findService((await params).slug);
  const model = scenes.get(service.sceneKey ?? "");
  const scene = model ? {...model, preview: service.scenePreview?.src ?? model.preview} : undefined;
  return <ServicePage service={service} scene={scene} />;
}
