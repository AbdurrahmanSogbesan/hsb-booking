import Link from "next/link";

export default function BrowseLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <header className="sticky top-0 z-20 bg-canvas/80 backdrop-blur-lg backdrop-saturate-150 [@media(prefers-reduced-transparency:reduce)]:bg-canvas [@media(prefers-reduced-transparency:reduce)]:backdrop-filter-none">
        <div className="mx-auto flex h-16 w-full max-w-page items-center px-4 sm:px-6">
          <Link
            href="/"
            className="flex items-center gap-2.5 rounded-control text-lg font-semibold tracking-tight"
          >
            <span
              aria-hidden
              className="grid size-8 place-items-center rounded-[0.6rem] bg-wine text-sm font-bold text-blush"
            >
              H
            </span>
            HSB Booking
          </Link>
        </div>
      </header>
      <main id="main" className="flex flex-1 flex-col">
        {children}
      </main>
    </>
  );
}
