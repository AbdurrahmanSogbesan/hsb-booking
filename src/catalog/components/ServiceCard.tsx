import { ImageOff } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { formatPrice } from "@/shared/utils/utils";
import type { ServiceSummary } from "../services/catalog";

type ServiceCardProps = {
  service: ServiceSummary;
  preloadImage?: boolean;
};

export function ServiceCard({ service, preloadImage = false }: ServiceCardProps) {
  const [imageUrl] = service.imageUrls;

  return (
    <Link
      href={`/services/${service.id}`}
      className="flex h-full flex-col rounded-card border border-line bg-white p-3 transition-colors hover:border-blush-strong"
    >
      <div className="relative aspect-[4/3] overflow-hidden rounded-[0.9rem] bg-blush">
        {imageUrl ? (
          <Image
            src={imageUrl}
            alt=""
            fill
            preload={preloadImage}
            sizes="(min-width: 1280px) 280px, (min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
            className="object-cover"
          />
        ) : (
          <div className="grid h-full place-items-center text-wine/50">
            <ImageOff aria-hidden className="size-8" />
          </div>
        )}
      </div>
      <div className="flex flex-1 flex-col px-1 pt-3 pb-1">
        <h3 className="leading-snug font-semibold">{service.name}</h3>
        <p className="mt-0.5 text-sm text-ink-muted">{service.provider.name}</p>
        <p className="mt-auto pt-3 font-semibold">{formatPrice(service.priceKobo)}</p>
      </div>
    </Link>
  );
}
