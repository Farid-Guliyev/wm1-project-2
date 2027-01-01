import { useCallback, useEffect, useState } from "react";
import { api } from "../../../api/client.js";

export default function useAvailability(listingId, userId) {
  const [availability, setAvailability] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadAvailability = useCallback(async () => {
    if (!listingId) return;

    setLoading(true);
    setError("");

    try {
      const data = await api(`/listings/${listingId}/availability`, {
        userId,
      });

      setAvailability(Array.isArray(data) ? data : (data.data ?? []));
    } catch (err) {
      setError(err.message || "Could not load availability.");
    } finally {
      setLoading(false);
    }
  }, [listingId, userId]);

  useEffect(() => {
    loadAvailability();
  }, [loadAvailability]);

  const createAvailability = async (formData) => {
    setError("");

    try {
      await api(`/listings/${listingId}/availability`, {
        method: "POST",
        userId,
        body: formData,
      });

      const data = await api(`/listings/${listingId}/availability`, {
        userId,
      });

      setAvailability(Array.isArray(data) ? data : (data.data ?? []));
      return true;
    } catch (err) {
      setError(err.message || "Could not create availability.");
      return false;
    }
  };

  const updateAvailability = async (availabilityId, status) => {
    setError("");

    try {
      await api(`/availability/${availabilityId}`, {
        method: "PATCH",
        userId,
        body: { status },
      });

      const data = await api(`/listings/${listingId}/availability`, {
        userId,
      });

      setAvailability(Array.isArray(data) ? data : (data.data ?? []));
      return true;
    } catch (err) {
      setError(err.message || "Could not update availability.");
      return false;
    }
  };

  return {
    availability,
    loading,
    error,
    loadAvailability,
    createAvailability,
    updateAvailability,
  };
}
