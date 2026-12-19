"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import Form from "next/form";
import Link from "next/link";
import { useLayoutEffect, useRef, useState } from "react";
import { cn } from "@/shared/utils/utils";
import { catalogHref, type CatalogQuery } from "../searchParams";
import type { Category } from "../services/catalog";

type ScrollEdge = "fits" | "start" | "middle" | "end";

function scrollEdge(scroller: HTMLElement): ScrollEdge {
  const maxScroll = scroller.scrollWidth - scroller.clientWidth;
  if (maxScroll <= 1) return "fits";
  if (scroller.scrollLeft <= 1) return "start";
  if (scroller.scrollLeft >= maxScroll - 1) return "end";
  return "middle";
}

function edgeMask(canScrollBack: boolean, canScrollForward: boolean) {
  if (!canScrollBack && !canScrollForward) return undefined;
  const start = canScrollBack ? "transparent var(--fade-clear), #000 var(--fade)" : "#000";
  const end = canScrollForward
    ? "#000 calc(100% - var(--fade)), transparent calc(100% - var(--fade-clear))"
    : "#000";
  return `linear-gradient(to right, ${start}, ${end})`;
}

const arrowClasses =
  "pressable absolute top-1/2 hidden size-8 -translate-y-1/2 place-items-center rounded-full border border-line-strong bg-white shadow-sm hover:bg-blush md:grid";

const chipClasses =
  "pressable inline-flex h-9 items-center rounded-full border px-3.5 text-sm font-medium whitespace-nowrap";

export function CategoryChips({
  categories,
  query,
}: {
  categories: Category[];
  query: CatalogQuery;
}) {
  const queryKey = catalogHref(query, 1);
  const [syncedQueryKey, setSyncedQueryKey] = useState(queryKey);
  const [selectedSlugs, setSelectedSlugs] = useState(query.categorySlugs);
  const [edge, setEdge] = useState<ScrollEdge>("fits");
  const scrollerRef = useRef<HTMLDivElement>(null);
  const canScrollBack = edge === "middle" || edge === "end";
  const canScrollForward = edge === "start" || edge === "middle";

  // Reset to the URL when it changes (Clear filters, back and forward) without
  // remounting, so keyboard focus stays on the chip that was just toggled.
  if (syncedQueryKey !== queryKey) {
    setSyncedQueryKey(queryKey);
    setSelectedSlugs(query.categorySlugs);
  }

  const isAllSelected = !categories.some((category) => selectedSlugs.includes(category.slug));

  // Measured before paint so the fades don't appear a frame late.
  useLayoutEffect(() => {
    const scroller = scrollerRef.current;
    if (!scroller) return;
    const observer = new ResizeObserver(() => setEdge(scrollEdge(scroller)));
    observer.observe(scroller);
    return () => observer.disconnect();
  }, []);

  function scrollByPage(direction: 1 | -1) {
    const scroller = scrollerRef.current;
    if (!scroller) return;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    scroller.scrollBy({
      left: direction * scroller.clientWidth * 0.8,
      behavior: reduceMotion ? "auto" : "smooth",
    });
  }

  function toggleCategory(slug: string, checked: boolean) {
    setSelectedSlugs((current) =>
      checked ? [...current, slug] : current.filter((selected) => selected !== slug),
    );
  }

  return (
    <Form action="/" className="relative min-w-0 flex-1 max-sm:basis-full">
      <fieldset className="min-w-0">
        <legend className="sr-only">Category</legend>
        <div
          ref={scrollerRef}
          onScroll={(event) => setEdge(scrollEdge(event.currentTarget))}
          style={{ maskImage: edgeMask(canScrollBack, canScrollForward) }}
          // --fade-clear leaves room for the arrow buttons; scroll-padding keeps a chip
          // brought into view clear of the faded edges.
          className="-m-1 flex scroll-px-(--fade) gap-2 overflow-x-auto p-1 [--fade-clear:0px] [--fade:2rem] [scrollbar-width:none] md:[--fade-clear:2.25rem] md:[--fade:4.5rem] [&::-webkit-scrollbar]:hidden"
        >
          <Link
            href={catalogHref({ ...query, categorySlugs: [] }, 1)}
            aria-current={isAllSelected || undefined}
            className={cn(
              chipClasses,
              "flex-none",
              isAllSelected
                ? "border-wine bg-wine text-white"
                : "border-line-strong bg-white hover:bg-blush",
            )}
          >
            All
          </Link>
          {categories.map((category) => (
            <label
              key={category.id}
              // relative keeps the hidden checkbox inside the chip row; without it the
              // checkbox is placed against the page and widens it.
              className="relative flex-none cursor-pointer"
              // The checkbox is visually hidden, so bring the whole chip into view.
              onFocus={(event) =>
                event.currentTarget.scrollIntoView({ block: "nearest", inline: "nearest" })
              }
            >
              <input
                type="checkbox"
                name="category"
                value={category.slug}
                checked={selectedSlugs.includes(category.slug)}
                onChange={(event) => {
                  toggleCategory(category.slug, event.currentTarget.checked);
                  event.currentTarget.form?.requestSubmit();
                }}
                className="peer sr-only"
              />
              <span
                className={cn(
                  chipClasses,
                  "border-line-strong bg-white peer-checked:border-wine peer-checked:bg-wine peer-checked:text-white peer-not-checked:hover:bg-blush",
                  "peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-wine",
                )}
              >
                {category.name}
              </span>
            </label>
          ))}
        </div>
      </fieldset>
      {/* Out of the tab order: focusing a chip already scrolls it into view. */}
      {canScrollBack && (
        <button
          type="button"
          tabIndex={-1}
          onClick={() => scrollByPage(-1)}
          aria-label="Scroll categories left"
          className={cn(arrowClasses, "left-0")}
        >
          <ChevronLeft aria-hidden className="size-4" />
        </button>
      )}
      {canScrollForward && (
        <button
          type="button"
          tabIndex={-1}
          onClick={() => scrollByPage(1)}
          aria-label="Scroll categories right"
          className={cn(arrowClasses, "right-0")}
        >
          <ChevronRight aria-hidden className="size-4" />
        </button>
      )}
      {query.min && <input type="hidden" name="min" value={query.min} />}
      {query.max && <input type="hidden" name="max" value={query.max} />}
    </Form>
  );
}
