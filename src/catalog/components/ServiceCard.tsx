import { ImageOff } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { cn, formatPrice } from "@/shared/utils/utils";
import type { ServiceSummary } from "../services/catalog";

type ServiceCardProps = {
  service: ServiceSummary;
  preloadImage?: boolean;
};

export function ServiceCard({ service, preloadImage = false }: ServiceCardProps) {
  const [imageUrl] = service.imageUrls;
  const [isImageLoaded, setIsImageLoaded] = useState(false);

  return (
    <Link href={`/services/${service.id}`} className="group block rounded-[0.9rem]">
      <div className="relative aspect-[4/3] overflow-hidden rounded-[0.9rem] bg-blush">
        {imageUrl ? (
          <Image
            src={imageUrl}
            alt=""
            fill
            preload={preloadImage}
            sizes="(min-width: 1024px) 270px, (min-width: 768px) 33vw, (min-width: 360px) 50vw, 100vw"
            onLoad={() => setIsImageLoaded(true)}
            data-fade
            className={cn(
              "object-cover opacity-0 transition-opacity duration-200",
              isImageLoaded && "opacity-100",
            )}
          />
        ) : (
          <div className="grid h-full place-items-center text-wine/50">
            <ImageOff aria-hidden className="size-8" />
          </div>
        )}
      </div>
      <h3 className="mt-3 text-[0.9375rem] leading-snug font-semibold group-hover:underline">
        {service.name}
      </h3>
      <p className="mt-0.5 text-sm text-ink-muted">{service.provider.name}</p>
      <p className="mt-1.5 text-[0.9375rem] font-medium">{formatPrice(service.priceKobo)}</p>
    </Link>
  );
}
