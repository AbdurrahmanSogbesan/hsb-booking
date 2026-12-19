"use client";

import { ImageOff, Images } from "lucide-react";
import Image from "next/image";
import { useRef, useState, type MouseEvent, type UIEvent } from "react";
import { cn } from "@/shared/utils/utils";
import { CatalogBackLink } from "./CatalogBackLink";
import { PhotoViewer } from "./PhotoViewer";

type ServiceGalleryProps = {
  name: string;
  imageUrls: string[];
};

// The first photo is preloaded by both layouts; identical sizes let the browser fetch it once.
function mainPhotoSizes(count: number) {
  if (count >= 3) return "(min-width: 1024px) 736px, 100vw";
  if (count === 2) return "(min-width: 1024px) 664px, 100vw";
  return "(min-width: 1024px) 1104px, 100vw";
}

function viewAllLabel(count: number) {
  if (count === 1) return "View photo";
  if (count === 2) return "View 2 photos";
  return `Show all ${count} photos`;
}

export function ServiceGallery({ name, imageUrls }: ServiceGalleryProps) {
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const [slide, setSlide] = useState(0);
  const openerRef = useRef<HTMLElement | null>(null);
  const count = imageUrls.length;
  const mainSizes = mainPhotoSizes(count);

  function openViewer(index: number, event: MouseEvent<HTMLElement>) {
    openerRef.current = event.currentTarget;
    setOpenIndex(index);
  }

  // Called again by the dialog's close event, once the page is no longer inert, so focus
  // lands back on the photo even where clicking a button doesn't focus it (Safari).
  function closeViewer() {
    setOpenIndex(null);
    openerRef.current?.focus();
  }

  function handleSlideScroll(event: UIEvent<HTMLDivElement>) {
    const track = event.currentTarget;
    setSlide(Math.round(track.scrollLeft / track.clientWidth));
  }

  return (
    <>
      <div className="relative -mx-4 sm:-mx-6 lg:hidden">
        {count === 0 ? (
          <NoPhotos className="aspect-[4/3] sm:aspect-[3/2]" />
        ) : (
          <div
            onScroll={handleSlideScroll}
            className="flex aspect-[4/3] snap-x snap-mandatory overflow-x-auto bg-blush [scrollbar-width:none] sm:aspect-[3/2] [&::-webkit-scrollbar]:hidden"
          >
            {imageUrls.map((url, index) => (
              <button
                key={url}
                type="button"
                onClick={(event) => openViewer(index, event)}
                aria-label={`View photo ${index + 1} of ${count}`}
                className="relative h-full w-full flex-none snap-center snap-always isolate focus-visible:-outline-offset-4"
              >
                <Image
                  src={url}
                  alt=""
                  fill
                  preload={index === 0}
                  sizes={mainSizes}
                  className="-z-10 object-cover"
                />
              </button>
            ))}
          </div>
        )}
        <CatalogBackLink variant="overlay" />
        {count > 1 && (
          <span
            aria-hidden
            className="pointer-events-none absolute right-3 bottom-3 rounded-full bg-ink/60 px-2.5 py-1 text-xs font-medium text-white"
          >
            {slide + 1} / {count}
          </span>
        )}
      </div>

      <div className="relative hidden lg:block">
        <div
          className={cn(
            "grid h-[27.5rem] gap-2 overflow-hidden rounded-card",
            count >= 3 && "grid-cols-[2fr_1fr]",
            count === 2 && "grid-cols-[3fr_2fr]",
          )}
        >
          {count === 0 ? (
            <NoPhotos />
          ) : (
            <>
              <PhotoTile
                url={imageUrls[0]}
                index={0}
                count={count}
                sizes={mainSizes}
                preload
                onOpen={openViewer}
              />
              {count === 2 && (
                <PhotoTile
                  url={imageUrls[1]}
                  index={1}
                  count={count}
                  sizes="440px"
                  onOpen={openViewer}
                />
              )}
              {count >= 3 && (
                <div className="grid min-h-0 gap-2">
                  <PhotoTile
                    url={imageUrls[1]}
                    index={1}
                    count={count}
                    sizes="368px"
                    onOpen={openViewer}
                  />
                  <PhotoTile
                    url={imageUrls[2]}
                    index={2}
                    count={count}
                    sizes="368px"
                    onOpen={openViewer}
                  />
                </div>
              )}
            </>
          )}
        </div>
        {count > 0 && (
          <button
            type="button"
            onClick={(event) => openViewer(0, event)}
            className="pressable absolute right-3.5 bottom-3.5 inline-flex items-center gap-1.5 rounded-control bg-white px-3 py-2 text-[0.8125rem] font-medium shadow-sm"
          >
            <Images aria-hidden className="size-4" />
            {viewAllLabel(count)}
          </button>
        )}
      </div>

      {count > 0 && (
        <PhotoViewer
          name={name}
          imageUrls={imageUrls}
          openIndex={openIndex}
          onClose={closeViewer}
        />
      )}
    </>
  );
}

type PhotoTileProps = {
  url: string;
  index: number;
  count: number;
  sizes: string;
  preload?: boolean;
  onOpen: (index: number, event: MouseEvent<HTMLElement>) => void;
};

function PhotoTile({ url, index, count, sizes, preload = false, onOpen }: PhotoTileProps) {
  return (
    <button
      type="button"
      onClick={(event) => onOpen(index, event)}
      aria-label={`View photo ${index + 1} of ${count}`}
      className={cn(
        "pressable pressable-subtle relative block size-full min-h-0 overflow-hidden bg-blush isolate focus-visible:-outline-offset-4",
        "after:absolute after:inset-0 after:bg-ink after:opacity-0 after:transition-opacity after:duration-150 after:ease-[ease]",
        "[@media(hover:hover)_and_(pointer:fine)]:cursor-zoom-in [@media(hover:hover)_and_(pointer:fine)]:hover:after:opacity-8",
      )}
    >
      <Image src={url} alt="" fill preload={preload} sizes={sizes} className="-z-10 object-cover" />
    </button>
  );
}

function NoPhotos({ className }: { className?: string }) {
  return (
    <div className={cn("grid size-full place-items-center bg-blush text-wine/50", className)}>
      <ImageOff aria-hidden className="size-10" />
      <span className="sr-only">No photos for this service yet</span>
    </div>
  );
}
