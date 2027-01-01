import { useCallback, useEffect, useState } from "react";
import {
  getMyListings,
  createListing,
  updateListing,
  archiveListing,
  updateListingStatus,
} from "../api.js";

export function useMyListings(userId) {
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  // Listing-ləri backend-dən yenidən gətirir.
  const refresh = useCallback(
    async (signal) => {
      if (!userId) {
        setListings([]);
        setLoading(false);
        setError("User ID is missing.");
        return;
      }

      setLoading(true);
      setError("");

      try {
        const data = await getMyListings(userId, signal);
        setListings(data);
      } catch (err) {
        if (err.name !== "AbortError") {
          setError(err.message || "Could not load listings.");
        }
      } finally {
        if (!signal?.aborted) {
          setLoading(false);
        }
      }
    },
    [userId],
  );

  // Component açıldıqda listing-ləri yüklə.
  useEffect(() => {
    const controller = new AbortController();

    refresh(controller.signal);

    return () => controller.abort();
  }, [refresh]);

  // Yeni listing yarat.
  const addListing = async (listingData) => {
    setSaving(true);
    setError("");

    try {
      const created = await createListing(listingData, userId);

      await refresh();

      return created;
    } catch (err) {
      setError(err.message || "Could not create listing.");
      throw err;
    } finally {
      setSaving(false);
    }
  };

  // Mövcud listing-i redaktə et.
  const editListing = async (listingId, listingData) => {
    setSaving(true);
    setError("");

    try {
      const updated = await updateListing(listingId, listingData, userId);

      await refresh();

      return updated;
    } catch (err) {
      setError(err.message || "Could not update listing.");
      throw err;
    } finally {
      setSaving(false);
    }
  };
  // Change listing status between active and inactive.
  const changeStatus = async (listingId, status) => {
    setSaving(true);
    setError("");

    try {
      await updateListingStatus(listingId, status, userId);

      await refresh();
    } catch (err) {
      setError(err.message || "Could not update listing status.");
      throw err;
    } finally {
      setSaving(false);
    }
  };

  // Listing-i archive et.
  const archive = async (listingId) => {
    setSaving(true);
    setError("");

    try {
      await archiveListing(listingId, userId);

      await refresh();
    } catch (err) {
      setError(err.message || "Could not archive listing.");
      throw err;
    } finally {
      setSaving(false);
    }
  };

  return {
    listings,
    loading,
    saving,
    error,
    refresh,
    addListing,
    editListing,
    archive,
    changeStatus,
  };
}
