"use client";

import { NextAvailableDate } from "@/booking";
import { ServiceDetails } from "@/catalog";

export function ServiceDetailsPage({ serviceId }: { serviceId: string }) {
  return (
    <ServiceDetails
      serviceId={serviceId}
      renderNextAvailable={(providerId, layout) => (
        <NextAvailableDate providerId={providerId} serviceId={serviceId} layout={layout} />
      )}
    />
  );
}
