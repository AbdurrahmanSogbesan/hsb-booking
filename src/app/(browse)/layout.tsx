import Link from "next/link";

export default function BrowseLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <header className="border-b border-line bg-white">
        <div className="mx-auto flex h-16 w-full max-w-page items-center justify-between px-4 sm:px-6">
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
          <nav aria-label="Main">
            <Link
              href="/"
              className="rounded-control px-3 py-2 text-sm font-medium text-ink-muted hover:bg-blush hover:text-ink"
            >
              Services
            </Link>
          </nav>
        </div>
      </header>
      <main id="main" className="flex flex-1 flex-col">
        {children}
      </main>
    </>
  );
}
