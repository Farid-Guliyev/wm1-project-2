import { useCallback, useEffect, useState } from "react";
import {
  getProviderTransactions,
  getTransactionById,
  updateTransactionStatus,
} from "../api.js";

export function useProviderRequests(userId) {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  // Load provider's incoming transactions.
  const refresh = useCallback(async () => {
    if (!userId) {
      setTransactions([]);
      setLoading(false);
      setError("User ID is missing.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const data = await getProviderTransactions(userId);
      setTransactions(data);
    } catch (err) {
      setError(err.message || "Could not load provider requests.");
    } finally {
      setLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  // Load one transaction's details.
  const getDetails = async (transactionId) => {
    try {
      return await getTransactionById(transactionId, userId);
    } catch (err) {
      setError(err.message || "Could not load transaction details.");
      throw err;
    }
  };

  // Change transaction status.
  const changeStatus = async (transactionId, status) => {
    setSaving(true);
    setError("");

    try {
      const updated = await updateTransactionStatus(
        transactionId,
        status,
        userId,
      );

      await refresh();

      return updated;
    } catch (err) {
      setError(err.message || "Could not update transaction status.");
      throw err;
    } finally {
      setSaving(false);
    }
  };

  return {
    transactions,
    loading,
    saving,
    error,
    refresh,
    getDetails,
    changeStatus,
  };
}
