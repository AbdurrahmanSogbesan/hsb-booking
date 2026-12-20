# HSB Booking

A Next.js app for browsing HotSpots Beauty services and booking an appointment.

Live: <https://hsb-booking.vercel.app>

## Setup

- Node.js 20.9 or later (the minimum for Next.js 16; developed on Node 22).
- `npm install`, then `npm run dev` and open <http://localhost:3000>.

## Tests

- Unit tests (Vitest, `npm test`) cover the booking reducer, idempotency keys, booking errors, email suggestions, the calendar file and the services request.
- End-to-end tests (Playwright, `npm run test:e2e` after `npx playwright install chromium`) cover filtering, booking in WAT, a taken slot, same-key retries, and the error and not-found states, with every API request mocked.
- CI runs typecheck, lint, both suites and the build on every push and pull request.

## Configuration

- `NEXT_PUBLIC_API_BASE_URL` is the base URL of the HSB API that the browser calls; copy `.env.example` to `.env.local`.

## Assumptions

- Prices arrive in kobo and are shown in naira.
- Times are the salon's time (WAT, Africa/Lagos), shown and sent that way, because appointments are in person; visitors in other zones also see their local time.
- Every slot the API returns is 30 minutes, and services have no duration field, so the app shows "30 min" as a fixed value.
- A 409 "Interview slot is already booked" means the slot was taken: the app hides that time and asks for another.
- A 409 "Idempotency key was used for another booking" means the key belongs to a different booking: the app drops it and the next confirm uses a new one.
- Resending the same idempotency key returns the original booking, so retrying a booking is safe.

## Technical decisions

- All data loads in the browser, because the API's Cloudflare returns 403 to requests from Vercel's servers.
- TanStack Query handles loading, caching and retries.
- An axios client turns every failure into one `ApiError` type and marks network errors, timeouts, 429s and 5xx as retryable.
- The booking flow is a typed reducer: a state machine with date and time, details, submitting, uncertain and confirmed steps.
- Each booking attempt gets one idempotency key, reused on every retry and kept in `sessionStorage` across a reload, so a retry never creates a second booking.
- Code is grouped into feature modules (`catalog`, `booking`) on a `shared` module; each feature exposes a small public API through its `index.ts`, and lower layers never import higher ones.
- Components are hand-built in TypeScript (`.tsx`) with Tailwind CSS v4, with no component library.
- Colours are chosen to match HSB's brand (wine and blush).

## Trade-offs

- Mobile LCP on the home page is about 4.5s, because images wait for data that loads in the browser (desktop is about 1.2 to 1.7s).
- The e2e tests run the browser on Lagos time, because Playwright's fixed clock breaks time-zone-aware dates in other zones; other zones were checked by hand.
- The confirmation is kept in the tab for 30 minutes, so a refresh doesn't lose it.
- Unit tests cover the pure logic only; components are tested through the end-to-end suite.

## Improvements with more time

- Load data on the server if the API allowed server requests, which would improve the mobile LCP.
- An e2e test that runs without Playwright's fixed clock, so it can prove the flow from any time zone.
