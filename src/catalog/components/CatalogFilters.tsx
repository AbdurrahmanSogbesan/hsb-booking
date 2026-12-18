"use client";

import { Check, SlidersHorizontal } from "lucide-react";
import Form from "next/form";
import Link from "next/link";
import { useId, useState, type FormEvent } from "react";
import { Button, buttonStyles } from "@/shared/components/Button";
import { Dialog } from "@/shared/components/Dialog";
import { cn } from "@/shared/utils/utils";
import {
  catalogHref,
  hasActiveFilters,
  hasPriceFilter,
  validatePrice,
  type CatalogQuery,
  type PriceField,
} from "../searchParams";
import type { Category } from "../services/catalog";

type CatalogFiltersProps = {
  categories: Category[] | null;
  query: CatalogQuery;
};

export function CatalogFilters({ categories, query }: CatalogFiltersProps) {
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const sheetFormId = useId();
  const knownSlugs = new Set(categories?.map((category) => category.slug));
  const activeCount =
    query.categorySlugs.filter((slug) => knownSlugs.has(slug)).length +
    (hasPriceFilter(query) ? 1 : 0);
  const showClear = hasActiveFilters(query);

  return (
    <>
      <div className="mb-6 md:hidden">
        <div className="flex items-center gap-2">
          <Button variant="secondary" onClick={() => setIsSheetOpen(true)}>
            <SlidersHorizontal aria-hidden className="size-4" />
            Filters
            {activeCount > 0 && (
              <span className="grid h-5 min-w-5 place-items-center rounded-full bg-wine px-1.5 text-xs text-white">
                {activeCount}
                <span className="sr-only"> active</span>
              </span>
            )}
          </Button>
          {showClear && (
            <Link href="/" className={buttonStyles({ variant: "ghost" })}>
              Clear filters
            </Link>
          )}
        </div>
        {query.priceError && (
          <p className="mt-2 text-sm text-danger">{query.priceError.message}</p>
        )}
        <Dialog
          open={isSheetOpen}
          onClose={() => setIsSheetOpen(false)}
          placement="sheet"
          title="Filters"
          footer={
            <div className="flex gap-3">
              <Link
                href="/"
                onClick={() => setIsSheetOpen(false)}
                className={buttonStyles({ variant: "secondary", fullWidth: true })}
              >
                Reset
              </Link>
              <Button type="submit" form={sheetFormId} fullWidth>
                Apply
              </Button>
            </div>
          }
        >
          {/* Mounted only while open, so closing without Apply discards the changes. */}
          {isSheetOpen && (
            <FiltersForm
              id={sheetFormId}
              layout="sheet"
              categories={categories}
              query={query}
              onValidSubmit={() => setIsSheetOpen(false)}
            />
          )}
        </Dialog>
      </div>

      <div className="mb-8 hidden md:block">
        <FiltersForm
          layout="inline"
          categories={categories}
          query={query}
          showClear={showClear}
        />
      </div>
    </>
  );
}

type FiltersFormProps = {
  id?: string;
  layout: "inline" | "sheet";
  categories: Category[] | null;
  query: CatalogQuery;
  showClear?: boolean;
  onValidSubmit?: () => void;
};

function FiltersForm({
  id,
  layout,
  categories,
  query,
  showClear = false,
  onValidSubmit,
}: FiltersFormProps) {
  const queryKey = catalogHref(query, 1);
  const [syncedQueryKey, setSyncedQueryKey] = useState(queryKey);
  const [selectedSlugs, setSelectedSlugs] = useState(query.categorySlugs);
  const [min, setMin] = useState(query.min);
  const [max, setMax] = useState(query.max);
  const [priceError, setPriceError] = useState(query.priceError);
  const fieldId = useId();

  // Reset to the URL when it changes (Clear filters, back and forward) without
  // remounting, so keyboard focus stays on the chip that was just toggled.
  if (syncedQueryKey !== queryKey) {
    setSyncedQueryKey(queryKey);
    setSelectedSlugs(query.categorySlugs);
    setMin(query.min);
    setMax(query.max);
    setPriceError(query.priceError);
  }

  function toggleCategory(slug: string, checked: boolean) {
    setSelectedSlugs((current) =>
      checked ? [...current, slug] : current.filter((selected) => selected !== slug),
    );
  }
  const errorId = `${fieldId}-price-error`;
  const isInline = layout === "inline";

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    const { error } = validatePrice(min, max);

    if (error) {
      event.preventDefault();
      setPriceError(error);
      document.getElementById(`${fieldId}-${error.field}`)?.focus();
      return;
    }

    setPriceError(undefined);
    onValidSubmit?.();
  }

  return (
    <Form
      action="/"
      id={id}
      noValidate
      onSubmit={handleSubmit}
      className={cn("space-y-5", isInline && "rounded-card border border-line bg-white p-5")}
    >
      {categories && categories.length > 0 && (
        <fieldset>
          <legend className="mb-2.5 text-sm font-semibold">Category</legend>
          <div className="flex flex-wrap gap-2">
            {categories.map((category) => (
              <label key={category.id} className="cursor-pointer">
                <input
                  type="checkbox"
                  name="category"
                  value={category.slug}
                  checked={selectedSlugs.includes(category.slug)}
                  onChange={(event) => {
                    toggleCategory(category.slug, event.currentTarget.checked);
                    if (isInline) event.currentTarget.form?.requestSubmit();
                  }}
                  className="peer sr-only"
                />
                <span className="inline-flex h-9 items-center gap-1.5 rounded-full border border-line bg-white px-3.5 text-sm font-medium transition-colors peer-checked:border-wine peer-checked:bg-blush peer-checked:text-wine peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-wine hover:border-line-strong [&>svg]:hidden peer-checked:[&>svg]:block">
                  <Check aria-hidden className="size-3.5" />
                  {category.name}
                </span>
              </label>
            ))}
          </div>
        </fieldset>
      )}

      <fieldset>
        <legend className="mb-2.5 text-sm font-semibold">Price</legend>
        <div className={cn("flex flex-wrap items-end gap-3", !isInline && "grid grid-cols-2")}>
          <PriceInput
            id={`${fieldId}-min`}
            field="min"
            label="Minimum"
            value={min}
            onChange={setMin}
            isInvalid={priceError?.field === "min"}
            errorId={errorId}
            fullWidth={!isInline}
          />
          <PriceInput
            id={`${fieldId}-max`}
            field="max"
            label="Maximum"
            value={max}
            onChange={setMax}
            isInvalid={priceError?.field === "max"}
            errorId={errorId}
            fullWidth={!isInline}
          />
          {isInline && (
            <>
              <Button type="submit">Apply</Button>
              {showClear && (
                <Link href="/" className={buttonStyles({ variant: "ghost" })}>
                  Clear filters
                </Link>
              )}
            </>
          )}
        </div>
        {priceError && (
          <p id={errorId} role="alert" className="mt-2 text-sm text-danger">
            {priceError.message}
          </p>
        )}
      </fieldset>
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
  fullWidth: boolean;
};

function PriceInput({
  id,
  field,
  label,
  value,
  onChange,
  isInvalid,
  errorId,
  fullWidth,
}: PriceInputProps) {
  return (
    <div className={cn(fullWidth && "w-full")}>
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
          placeholder="Any"
          value={value}
          onChange={(event) => onChange(event.currentTarget.value.replace(/[\s,]/g, ""))}
          aria-invalid={isInvalid || undefined}
          aria-describedby={isInvalid ? errorId : undefined}
          className={cn(
            "h-11 rounded-control border border-line-strong bg-white pr-3 pl-7 text-sm placeholder:text-ink-muted/70 aria-invalid:border-danger",
            fullWidth ? "w-full" : "w-36",
          )}
        />
      </div>
    </div>
  );
}
