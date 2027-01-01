import { api } from "../../api/client.js";

// Get listings owned by the selected provider.
// The backend defaults to active listings, so request each status.
export async function getMyListings(userId) {
  const statuses = ["active", "inactive", "archived"];

  const results = await Promise.all(
    statuses.map((status) =>
      api(
        `/listings?providerId=${encodeURIComponent(userId)}&status=${status}&limit=100`,
        { userId },
      ),
    ),
  );

  return results.flatMap((result) => result.data);
}

// Get one listing by ID.
export async function getListingById(listingId, userId) {
  const result = await api(`/listings/${encodeURIComponent(listingId)}`, {
    userId,
  });

  return result.data;
}

// Create a new listing.
export async function createListing(listingData, userId) {
  const result = await api("/listings", {
    method: "POST",
    userId,
    body: listingData,
  });

  return result.data;
}

// Update an existing listing.
export async function updateListing(listingId, listingData, userId) {
  const result = await api(`/listings/${encodeURIComponent(listingId)}`, {
    method: "PATCH",
    userId,
    body: listingData,
  });

  return result.data;
}

// Archive a listing.
// Backend rejects this operation if live transactions exist.
export async function archiveListing(listingId, userId) {
  const result = await api(`/listings/${encodeURIComponent(listingId)}`, {
    method: "DELETE",
    userId,
  });

  return result.data;
}

// Change listing status to active or inactive.
export async function updateListingStatus(listingId, status, userId) {
  const result = await api(`/listings/${encodeURIComponent(listingId)}`, {
    method: "PATCH",
    userId,
    body: { status },
  });

  return result.data;
}

// Get all availability periods for a listing.
export async function getListingAvailability(listingId, userId) {
  const result = await api(
    `/listings/${encodeURIComponent(listingId)}/availability`,
    { userId },
  );

  return result.data;
}

// Create an availability period.
export async function createAvailability(listingId, periodData, userId) {
  const result = await api(
    `/listings/${encodeURIComponent(listingId)}/availability`,
    {
      method: "POST",
      userId,
      body: periodData,
    },
  );

  return result.data;
}

// Update an availability period.
export async function updateAvailability(periodId, periodData, userId) {
  const result = await api(`/availability/${encodeURIComponent(periodId)}`, {
    method: "PATCH",
    userId,
    body: periodData,
  });

  return result.data;
}

// Deactivate an availability period.
export async function deactivateAvailability(periodId, userId) {
  const result = await api(`/availability/${encodeURIComponent(periodId)}`, {
    method: "DELETE",
    userId,
  });

  return result.data;
}

// Get incoming transactions for the selected provider.
export async function getProviderTransactions(userId) {
  const result = await api("/transactions?role=provider&limit=100", { userId });

  return result.data;
}

// Get transaction details by ID.
export async function getTransactionById(transactionId, userId) {
  const result = await api(
    `/transactions/${encodeURIComponent(transactionId)}`,
    { userId },
  );

  return result.data;
}

// Update transaction status.
export async function updateTransactionStatus(transactionId, status, userId) {
  const result = await api(
    `/transactions/${encodeURIComponent(transactionId)}/status`,
    {
      method: "PATCH",
      userId,
      body: { status },
    },
  );

  return result.data;
}
