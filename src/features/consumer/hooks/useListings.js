import { useCallback, useEffect, useState } from "react";
import { getActiveListings } from "../api.js";

export function useListings(userId) {
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const refresh = useCallback(async () => {
    if (!userId) {
      setListings([]);
      setLoading(false);
      setError("User ID is missing.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const data = await getActiveListings(userId);
      setListings(data);
    } catch (err) {
      setError(err.message || "Could not load listings.");
    } finally {
      setLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  return {
    listings,
    loading,
    error,
    refresh,
  };
}
