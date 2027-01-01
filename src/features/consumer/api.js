import { api } from "../../api/client.js";

// Get one listing by ID.
export async function getListingById(listingId, userId) {
  const result = await api(`/listings/${encodeURIComponent(listingId)}`, {
    userId,
  });

  return result.data;
}

// Get availability periods for a listing.
export async function getListingAvailability(listingId, userId) {
  const result = await api(
    `/listings/${encodeURIComponent(listingId)}/availability`,
    { userId },
  );

  return result.data;
}

// Check whether the selected rental period and quantity are available.
export async function checkAvailability(
  listingId,
  { quantity, startDate, endDate },
  userId,
) {
  const params = new URLSearchParams({
    quantity: String(quantity),
    startDate,
    endDate,
  });

  const result = await api(
    `/listings/${encodeURIComponent(listingId)}/availability/check?${params}`,
    { userId },
  );

  return result.data;
}

// Submit a rental request.
export async function createRentalRequest(requestData, userId) {
  const result = await api("/transactions", {
    method: "POST",
    userId,
    body: requestData,
  });

  return result.data;
}

export async function getActiveListings(userId) {
  const result = await api("/listings?status=active&page=1&limit=100", {
    userId,
  });

  return result.data;
}
