"use client";

import { ChevronDown, ChevronLeft, ChevronRight, ChevronUp, X } from "lucide-react";
import Form from "next/form";
import Link from "next/link";
import {
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type FocusEvent,
  type FormEvent,
  type KeyboardEvent,
} from "react";
import { Button } from "@/shared/components/Button";
import { Dialog } from "@/shared/components/Dialog";
import { cn, formatPrice, nairaToKobo } from "@/shared/utils/utils";
import {
  catalogHref,
  hasPriceFilter,
  validatePrice,
  type CatalogQuery,
  type PriceField,
} from "../searchParams";
import type { Category } from "../services/catalog";

const PRICE_HINT = "Leave a box empty for no limit.";
const DESKTOP_QUERY = "(min-width: 48rem)";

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

type CatalogFiltersProps = {
  categories: Category[] | null;
  query: CatalogQuery;
};

export function CatalogFilters({ categories, query }: CatalogFiltersProps) {
  return (
    <div className="mb-4">
      <div className="flex items-start gap-2">
        {categories && categories.length > 0 && (
          <CategoryChips categories={categories} query={query} />
        )}
        <PriceFilter query={query} />
      </div>
      {query.priceError && <p className="mt-2 text-sm text-danger">{query.priceError.message}</p>}
    </div>
  );
}

function CategoryChips({ categories, query }: { categories: Category[]; query: CatalogQuery }) {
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
    <Form action="/" className="relative min-w-0 flex-1">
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
              isAllSelected ? "border-wine bg-wine text-white" : "border-line-strong bg-white hover:bg-blush",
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

function formatNaira(naira: number) {
  return naira === 0 ? "₦0" : formatPrice(nairaToKobo(naira));
}

function priceLabel({ minNaira, maxNaira }: CatalogQuery) {
  if (minNaira !== undefined && maxNaira !== undefined) {
    return `${formatNaira(minNaira)}–${formatNaira(maxNaira)}`;
  }
  if (minNaira !== undefined) return `From ${formatNaira(minNaira)}`;
  if (maxNaira !== undefined) return `Up to ${formatNaira(maxNaira)}`;
  return "Price";
}

function PriceFilter({ query }: { query: CatalogQuery }) {
  const [openAs, setOpenAs] = useState<"popover" | "sheet" | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const popoverId = useId();
  const sheetId = useId();
  const headingId = useId();
  const hintId = useId();
  const isApplied = hasPriceFilter(query);
  const isActive = openAs !== null || isApplied;

  // Activity keeps this page mounted after navigating away; close the popover so it
  // isn't still open when the customer comes back.
  useLayoutEffect(() => () => setOpenAs(null), []);

  useEffect(() => {
    if (openAs !== "popover") return;
    function handlePointerDown(event: PointerEvent) {
      if (!containerRef.current?.contains(event.target as Node)) setOpenAs(null);
    }
    document.addEventListener("pointerdown", handlePointerDown);
    return () => document.removeEventListener("pointerdown", handlePointerDown);
  }, [openAs]);

  function toggle() {
    if (openAs) {
      setOpenAs(null);
      return;
    }
    setOpenAs(window.matchMedia(DESKTOP_QUERY).matches ? "popover" : "sheet");
  }

  function closePopover() {
    setOpenAs(null);
    triggerRef.current?.focus();
  }

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === "Escape" && openAs === "popover") {
      event.stopPropagation();
      closePopover();
    }
  }

  function handleBlur(event: FocusEvent<HTMLDivElement>) {
    const next = event.relatedTarget;
    if (openAs === "popover" && next && !event.currentTarget.contains(next)) setOpenAs(null);
  }

  return (
    <div
      ref={containerRef}
      onKeyDown={handleKeyDown}
      onBlur={handleBlur}
      className="relative ml-auto flex-none"
    >
      <div
        className={cn(
          "flex h-9 items-center rounded-full border text-sm font-medium transition-colors",
          isActive ? "bg-blush text-wine" : "bg-white",
          query.priceError ? "border-danger" : isActive ? "border-wine" : "border-line-strong",
        )}
      >
        <button
          ref={triggerRef}
          type="button"
          onClick={toggle}
          aria-haspopup="dialog"
          aria-expanded={openAs !== null}
          aria-controls={openAs === "sheet" ? sheetId : popoverId}
          className={cn(
            "pressable flex h-full items-center gap-1.5 rounded-full pl-3.5 whitespace-nowrap",
            isApplied ? "pr-2" : "pr-3",
            !isActive && "hover:bg-blush",
          )}
        >
          {priceLabel(query)}
          {!isApplied &&
            (openAs ? (
              <ChevronUp aria-hidden className="size-4" />
            ) : (
              <ChevronDown aria-hidden className="size-4" />
            ))}
        </button>
        {isApplied && (
          <Link
            href={catalogHref({ ...query, min: "", max: "" }, 1)}
            onClick={() => triggerRef.current?.focus()}
            aria-label="Remove price filter"
            className="pressable mr-1 grid size-7 place-items-center rounded-full hover:bg-blush-strong"
          >
            <X aria-hidden className="size-3.5" />
          </Link>
        )}
      </div>

      <div
        id={popoverId}
        role="dialog"
        aria-labelledby={headingId}
        aria-describedby={hintId}
        tabIndex={-1}
        hidden={openAs !== "popover"}
        data-fade
        className="absolute top-full right-0 z-30 mt-2 w-[21rem] origin-top-right rounded-card border border-line bg-white p-5 shadow-lg transition-[opacity,scale] duration-150 ease-out-strong starting:opacity-0 motion-safe:starting:scale-[0.97]"
      >
        <h2 id={headingId} className="font-semibold">
          Price range
        </h2>
        <p id={hintId} className="mt-0.5 text-sm text-ink-muted">
          {PRICE_HINT}
        </p>
        {openAs === "popover" && <PriceForm query={query} autoFocus onApplied={closePopover} />}
      </div>

      <Dialog
        id={sheetId}
        open={openAs === "sheet"}
        onClose={() => setOpenAs(null)}
        placement="sheet"
        title="Price range"
        description={PRICE_HINT}
      >
        {/* Mounted only while open, so closing without Apply discards the changes. */}
        {openAs === "sheet" && <PriceForm query={query} onApplied={() => setOpenAs(null)} />}
      </Dialog>
    </div>
  );
}

type PriceFormProps = {
  query: CatalogQuery;
  autoFocus?: boolean;
  onApplied: () => void;
};

function PriceForm({ query, autoFocus = false, onApplied }: PriceFormProps) {
  const [min, setMin] = useState(query.min);
  const [max, setMax] = useState(query.max);
  const [priceError, setPriceError] = useState(query.priceError);
  const fieldId = useId();
  const errorId = `${fieldId}-error`;
  const matchesApplied = min === query.min && max === query.max;

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    const { error } = validatePrice(min, max);

    if (error) {
      event.preventDefault();
      setPriceError(error);
      document.getElementById(`${fieldId}-${error.field}`)?.focus();
      return;
    }

    setPriceError(undefined);
    onApplied();
  }

  return (
    <Form action="/" noValidate onSubmit={handleSubmit} className="mt-4">
      {query.categorySlugs.map((slug) => (
        <input key={slug} type="hidden" name="category" value={slug} />
      ))}
      <div className="grid grid-cols-2 gap-3">
        <PriceInput
          id={`${fieldId}-min`}
          field="min"
          label="Minimum"
          value={min}
          onChange={setMin}
          isInvalid={priceError?.field === "min"}
          errorId={errorId}
          autoFocus={autoFocus}
        />
        <PriceInput
          id={`${fieldId}-max`}
          field="max"
          label="Maximum"
          value={max}
          onChange={setMax}
          isInvalid={priceError?.field === "max"}
          errorId={errorId}
        />
      </div>
      {priceError && (
        <p id={errorId} role="alert" className="mt-2 text-sm text-danger">
          {priceError.message}
        </p>
      )}
      <div className="mt-5 flex items-center justify-between gap-3">
        <Button
          variant="ghost"
          pressable
          onClick={() => {
            setMin("");
            setMax("");
            setPriceError(undefined);
          }}
        >
          Clear
        </Button>
        <Button type="submit" pressable disabled={matchesApplied}>
          Apply
        </Button>
      </div>
    </Form>
  );
}

type PriceInputProps = {
  id: string;
  field: PriceField;
  label: string;
  value: string;
  onChange: (value: string) => void;
  isInvalid: boolean;
  errorId: string;
  autoFocus?: boolean;
};

function PriceInput({
  id,
  field,
  label,
  value,
  onChange,
  isInvalid,
  errorId,
  autoFocus,
}: PriceInputProps) {
  return (
    <div>
      <label htmlFor={id} className="mb-1 block text-xs font-medium text-ink-muted">
        {label}
      </label>
      <div className="relative">
        <span
          aria-hidden
          className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-sm text-ink-muted"
        >
          ₦
        </span>
        <input
          id={id}
          name={value.trim() ? field : undefined}
          type="text"
          inputMode="decimal"
          autoComplete="off"
          autoFocus={autoFocus}
          placeholder="Any"
          value={value}
          onChange={(event) => onChange(event.currentTarget.value.replace(/[\s,]/g, ""))}
          aria-invalid={isInvalid || undefined}
          aria-describedby={isInvalid ? errorId : undefined}
          className="h-11 w-full rounded-control border border-line-strong bg-white pr-3 pl-7 text-sm placeholder:text-ink-muted/70 aria-invalid:border-danger"
        />
      </div>
    </div>
  );
}
