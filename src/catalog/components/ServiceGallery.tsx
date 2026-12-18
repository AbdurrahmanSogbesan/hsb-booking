"use client";

import { ImageOff } from "lucide-react";
import Image from "next/image";
import { useState } from "react";
import { cn } from "@/shared/utils/utils";

type ServiceGalleryProps = {
  name: string;
  imageUrls: string[];
};

export function ServiceGallery({ name, imageUrls }: ServiceGalleryProps) {
  const [selectedIndex, setSelectedIndex] = useState(0);

  if (imageUrls.length === 0) {
    return (
      <div className="grid aspect-[4/3] place-items-center rounded-card bg-blush text-wine/50">
        <ImageOff aria-hidden className="size-10" />
        <span className="sr-only">No photos for this service yet</span>
      </div>
    );
  }

  return (
    <div>
      <div className="relative aspect-[4/3] overflow-hidden rounded-card bg-blush">
        <Image
          src={imageUrls[selectedIndex]}
          alt={name}
          fill
          preload
          sizes="(min-width: 1024px) 560px, 100vw"
          className="object-cover"
        />
      </div>
      {imageUrls.length > 1 && (
        <ul className="mt-3 flex gap-3">
          {imageUrls.map((url, index) => (
            <li key={url}>
              <button
                type="button"
                onClick={() => setSelectedIndex(index)}
                aria-label={`Show photo ${index + 1} of ${imageUrls.length}`}
                aria-pressed={index === selectedIndex}
                className={cn(
                  "relative block size-20 overflow-hidden rounded-control bg-blush",
                  index === selectedIndex
                    ? "ring-2 ring-wine ring-offset-2 ring-offset-canvas"
                    : "opacity-70 hover:opacity-100",
                )}
              >
                <Image
                  src={url}
                  alt=""
                  fill
                  loading="eager"
                  sizes="80px"
                  className="object-cover"
                />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
