import { clsx } from "clsx";

export const cn = clsx;

const KOBO_PER_NAIRA = 100;

const wholeNaira = new Intl.NumberFormat("en-NG", {
  style: "currency",
  currency: "NGN",
  maximumFractionDigits: 0,
});

const nairaWithKobo = new Intl.NumberFormat("en-NG", {
  style: "currency",
  currency: "NGN",
  minimumFractionDigits: 2,
});

export function formatPrice(priceKobo: number) {
  if (priceKobo === 0) return "Free";
  const formatter = priceKobo % KOBO_PER_NAIRA === 0 ? wholeNaira : nairaWithKobo;
  return formatter.format(priceKobo / KOBO_PER_NAIRA);
}

export function nairaToKobo(naira: number) {
  return Math.round(naira * KOBO_PER_NAIRA);
}

export function koboToNaira(priceKobo: number) {
  return priceKobo / KOBO_PER_NAIRA;
}
