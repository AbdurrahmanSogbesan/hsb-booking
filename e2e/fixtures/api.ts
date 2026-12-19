export type ApiCategory = {
  id: string;
  name: string;
  slug: string;
  imageUrl: string;
};

export type ApiService = {
  id: string;
  name: string;
  slug: string;
  price: number;
  provider: { id: string; name: string };
  imageUrls: string[];
  category: ApiCategory;
};

export type ApiServiceSummary = Omit<ApiService, "category">;

export type ApiPagination = {
  total: number;
  perPage: number;
  page: number;
  totalPages: number;
  isFirst: boolean;
  isLast: boolean;
  nextPage: string | null;
  previousPage: string | null;
};

export type ApiProvider = {
  id: string;
  name: string;
  slug: string;
  serviceCategories: ApiCategory[];
  availability: Record<string, never>[];
};

export type ApiCalendarDay = {
  date: string;
  status: "available" | "fully_booked" | "closed";
};

export type ApiSlot = {
  start: string;
  end: string;
};

export type ApiBookingRequest = {
  serviceId: string;
  idempotencyKey: string;
  startsAt: string;
  email: string;
};

export type ApiBooking = {
  id: string;
  providerId: string;
  serviceId: string;
  startsAt: string;
};

export type ApiErrorBody = {
  statusCode: number;
  timestamp: string;
  path: string;
  message: string;
  code?: string;
};

export const NOW = new Date("2026-12-18T10:00:00+01:00");

export const hairStyling: ApiCategory = {
  id: "3b1f6c2a-8d4e-4f7a-9b2c-1d3e5f7a9b11",
  name: "Hair Styling",
  slug: "hair-styling",
  imageUrl: "https://images.pexels.com/photos/100/pexels-photo-100.jpeg",
};

export const nails: ApiCategory = {
  id: "4c2a7d3b-9e5f-4a8b-8c3d-2e4f6a8b0c22",
  name: "Nails",
  slug: "nails",
  imageUrl: "https://images.pexels.com/photos/101/pexels-photo-101.jpeg",
};

export const makeup: ApiCategory = {
  id: "5d3b8e4c-0f6a-4b9c-9d4e-3f5a7b9c1d33",
  name: "Makeup",
  slug: "makeup",
  imageUrl: "https://images.pexels.com/photos/102/pexels-photo-102.jpeg",
};

export const categories: ApiCategory[] = [hairStyling, nails, makeup];

export const glowStudio: ApiProvider = {
  id: "6e4c9f5d-1a7b-4c0d-8e5f-4a6b8c0d2e44",
  name: "Glow Studio",
  slug: "glow-studio",
  serviceCategories: [hairStyling, makeup],
  availability: [{}, {}],
};

const nailBar = { id: "7f5d0a6e-2b8c-4d1e-9f6a-5b7c9d1e3f55", name: "The Nail Bar" };

export const silkPress: ApiService = {
  id: "8a6e1b7f-3c9d-4e2f-8a7b-6c8d0e2f4a66",
  name: "Silk Press",
  slug: "silk-press",
  price: 1_800_000,
  provider: { id: glowStudio.id, name: glowStudio.name },
  imageUrls: ["https://images.pexels.com/photos/200/pexels-photo-200.jpeg"],
  category: hairStyling,
};

export const services: ApiService[] = [
  silkPress,
  {
    id: "9b7f2c8a-4d0e-4f3a-9b8c-7d9e1f3a5b77",
    name: "Blowout & Style",
    slug: "blowout-and-style",
    price: 1_200_000,
    provider: { id: glowStudio.id, name: glowStudio.name },
    imageUrls: ["https://images.pexels.com/photos/201/pexels-photo-201.jpeg"],
    category: hairStyling,
  },
  {
    id: "0c8a3d9b-5e1f-4a4b-8c9d-8e0f2a4b6c88",
    name: "Gel Manicure",
    slug: "gel-manicure",
    price: 800_000,
    provider: nailBar,
    imageUrls: ["https://images.pexels.com/photos/202/pexels-photo-202.jpeg"],
    category: nails,
  },
  {
    id: "1d9b4e0c-6f2a-4b5c-9d0e-9f1a3b5c7d99",
    name: "Acrylic Full Set",
    slug: "acrylic-full-set",
    price: 1_500_000,
    provider: nailBar,
    imageUrls: ["https://images.pexels.com/photos/203/pexels-photo-203.jpeg"],
    category: nails,
  },
  {
    id: "2e0c5f1d-7a3b-4c6d-8e1f-0a2b4c6d8eaa",
    name: "Soft Glam Makeup",
    slug: "soft-glam-makeup",
    price: 2_500_000,
    provider: { id: glowStudio.id, name: glowStudio.name },
    imageUrls: ["https://images.pexels.com/photos/204/pexels-photo-204.jpeg"],
    category: makeup,
  },
];

export const december2026: ApiCalendarDay[] = Array.from({ length: 31 }, (_, index) => {
  const day = index + 1;
  const date = `2026-12-${String(day).padStart(2, "0")}`;
  if (day <= 18) return { date, status: "closed" };
  if (day === 20) return { date, status: "fully_booked" };
  return { date, status: "available" };
});

export const slots: ApiSlot[] = [
  { start: "09:00", end: "09:30" },
  { start: "09:30", end: "10:00" },
  { start: "10:00", end: "10:30" },
  { start: "14:00", end: "14:30" },
];

export const BOOKING_ID = "3f1d6a2e-8b4c-4d7e-9f2a-1b3c5d7e9f00";

export function bookingFor(request: ApiBookingRequest): ApiBooking {
  return {
    id: BOOKING_ID,
    providerId: glowStudio.id,
    serviceId: request.serviceId,
    startsAt: new Date(request.startsAt).toISOString(),
  };
}

export function errorBody(status: number, path: string, message: string, code?: string) {
  const body: ApiErrorBody = {
    statusCode: status,
    timestamp: NOW.toISOString(),
    path,
    message,
  };
  if (code) body.code = code;
  return body;
}
