"use client";

import { ChevronLeft, ChevronRight, X } from "lucide-react";
import Image from "next/image";
import { useEffect, useRef, useState, type KeyboardEvent, type UIEvent } from "react";
import { Dialog } from "@/shared/components/Dialog";
import { cn } from "@/shared/utils/utils";

type PhotoViewerProps = {
  name: string;
  imageUrls: string[];
  openIndex: number | null;
  onClose: () => void;
};

export function PhotoViewer({ name, imageUrls, openIndex, onClose }: PhotoViewerProps) {
  return (
    <Dialog
      open={openIndex !== null}
      onClose={onClose}
      placement="fullscreen"
      title={`Photos of ${name}`}
    >
      {/* Mounted only while open, so each opening starts at the photo that was chosen. */}
      {openIndex !== null && (
        <ViewerContent name={name} imageUrls={imageUrls} startIndex={openIndex} onClose={onClose} />
      )}
    </Dialog>
  );
}

const arrowClasses =
  "absolute top-1/2 hidden size-11 -translate-y-1/2 place-items-center rounded-full bg-white/12 hover:bg-white/20 aria-disabled:opacity-40 aria-disabled:hover:bg-white/12 lg:grid";

type ViewerContentProps = {
  name: string;
  imageUrls: string[];
  startIndex: number;
  onClose: () => void;
};

function ViewerContent({ name, imageUrls, startIndex, onClose }: ViewerContentProps) {
  const [index, setIndex] = useState(startIndex);
  const trackRef = useRef<HTMLDivElement>(null);
  const count = imageUrls.length;
  const isFirst = index === 0;
  const isLast = index === count - 1;

  // The swipe track only has a width once the dialog is showing, which happens after this
  // component's own layout effects, so the starting photo is scrolled to here.
  useEffect(() => {
    const track = trackRef.current;
    if (track) track.scrollLeft = startIndex * track.clientWidth;
  }, [startIndex]);

  function goTo(next: number) {
    const clamped = Math.min(Math.max(next, 0), count - 1);
    setIndex(clamped);
    const track = trackRef.current;
    if (track && track.clientWidth > 0) track.scrollTo({ left: clamped * track.clientWidth });
  }

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    goTo(event.key === "ArrowLeft" ? index - 1 : index + 1);
  }

  function handleTrackScroll(event: UIEvent<HTMLDivElement>) {
    const track = event.currentTarget;
    setIndex(Math.round(track.scrollLeft / track.clientWidth));
  }

  return (
    <div onKeyDown={handleKeyDown} className="relative h-full [&_:focus-visible]:outline-white">
      <div className="absolute inset-x-4 top-4 z-10 flex items-center justify-between lg:inset-x-6">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close photos"
          className="grid size-10 place-items-center rounded-full bg-white/12 hover:bg-white/20"
        >
          <X aria-hidden className="size-5" />
        </button>
        <p aria-live="polite" className="text-sm text-white/80">
          <span aria-hidden>
            {index + 1} / {count}
          </span>
          <span className="sr-only">
            Photo {index + 1} of {count}
          </span>
        </p>
        <span aria-hidden className="size-10" />
      </div>

      <div
        ref={trackRef}
        onScroll={handleTrackScroll}
        className="absolute inset-x-0 top-16 bottom-6 flex snap-x snap-mandatory overflow-x-auto [scrollbar-width:none] lg:hidden [&::-webkit-scrollbar]:hidden"
      >
        {imageUrls.map((url, photoIndex) => (
          <div key={url} className="relative h-full w-full flex-none snap-center snap-always">
            <Image
              src={url}
              alt={`${name}, photo ${photoIndex + 1} of ${count}`}
              fill
              sizes="100vw"
              className="object-contain"
            />
          </div>
        ))}
      </div>

      <div className="absolute inset-x-24 top-18 bottom-24 hidden lg:block">
        {imageUrls.map((url, photoIndex) => (
          <Image
            key={url}
            src={url}
            alt={`${name}, photo ${photoIndex + 1} of ${count}`}
            aria-hidden={photoIndex !== index || undefined}
            fill
            sizes="calc(100vw - 12rem)"
            className={cn(
              "object-contain transition-opacity duration-200 ease-out-strong",
              photoIndex === index ? "opacity-100" : "opacity-0",
            )}
          />
        ))}
      </div>

      {count > 1 && (
        <>
          <button
            type="button"
            onClick={() => goTo(index - 1)}
            aria-disabled={isFirst || undefined}
            aria-label="Previous photo"
            className={cn(arrowClasses, "left-8")}
          >
            <ChevronLeft aria-hidden className="size-5" />
          </button>
          <button
            type="button"
            onClick={() => goTo(index + 1)}
            aria-disabled={isLast || undefined}
            aria-label="Next photo"
            className={cn(arrowClasses, "right-8")}
          >
            <ChevronRight aria-hidden className="size-5" />
          </button>
          <ul className="absolute bottom-5 left-1/2 hidden max-w-[calc(100%-3rem)] -translate-x-1/2 gap-2 overflow-x-auto p-1 lg:flex">
            {imageUrls.map((url, photoIndex) => (
              <li key={url} className="flex-none">
                <button
                  type="button"
                  onClick={() => goTo(photoIndex)}
                  aria-label={`Show photo ${photoIndex + 1} of ${count}`}
                  aria-current={photoIndex === index || undefined}
                  className={cn(
                    "relative block h-10 w-14 overflow-hidden rounded-md",
                    photoIndex === index
                      ? "outline-2 outline-offset-2 outline-white"
                      : "opacity-50 hover:opacity-100 focus-visible:opacity-100",
                  )}
                >
                  <Image src={url} alt="" fill sizes="56px" className="object-cover" />
                </button>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
