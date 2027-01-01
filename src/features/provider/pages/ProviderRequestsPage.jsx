import { useProviderRequests } from "../hooks/useProviderRequests";
import ProviderRequestCard from "../components/ProviderRequestCard";

export default function ProviderRequestsPage({ userId }) {
  const {
    transactions,
    loading,
    saving,
    error,
    refresh,
    changeStatus,
    getDetails,
  } = useProviderRequests(userId);

  const handleChangeStatus = async (transactionId, status) => {
    try {
      await changeStatus(transactionId, status);
    } catch {
      // Error is already stored in the hook.
    }
  };

  if (loading) {
    return <p>Loading incoming requests...</p>;
  }

  return (
    <main className="provider-requests-page">
      <header className="page-header">
        <div>
          <h1>Incoming Requests</h1>
          <p>Manage rental requests from other students.</p>
        </div>
      </header>

      {error && (
        <div role="alert" className="error-message">
          <p>{error}</p>

          <button type="button" onClick={refresh}>
            Try Again
          </button>
        </div>
      )}

      {!error && transactions.length === 0 && (
        <div className="empty-state">
          <h2>No incoming requests</h2>
          <p>You don't have any rental requests yet.</p>
        </div>
      )}

      {transactions.length > 0 && (
        <section className="requests-list">
          <p>Total requests: {transactions.length}</p>

          {transactions.map((transaction) => (
            <ProviderRequestCard
              key={transaction.id}
              transaction={transaction}
              onChangeStatus={handleChangeStatus}
              onGetDetails={getDetails}
              saving={saving}
            />
          ))}
        </section>
      )}
    </main>
  );
}
