import { useState } from "react";

function formatPrice(price) {
  return `${(price / 100).toFixed(2)} AZN`;
}

function formatDate(date) {
  if (!date) return "Not specified";

  return new Date(date).toLocaleDateString();
}

export default function ProviderRequestCard({
  transaction,
  onChangeStatus,
  onGetDetails,
  saving,
}) {
  const { status, listingSnapshot, requestDetails } = transaction;

  const [details, setDetails] = useState(null);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [detailsError, setDetailsError] = useState("");
  const [showDetails, setShowDetails] = useState(false);

  const handleViewDetails = async () => {
    if (showDetails) {
      setShowDetails(false);
      return;
    }

    if (details) {
      setShowDetails(true);
      return;
    }

    setDetailsLoading(true);
    setDetailsError("");

    try {
      const data = await onGetDetails(transaction.id);
      setDetails(data);
      setShowDetails(true);
    } catch (err) {
      setDetailsError(err.message || "Could not load transaction details.");
    } finally {
      setDetailsLoading(false);
    }
  };

  return (
    <article className="request-card">
      <div className="request-card-header">
        <h3>{listingSnapshot?.title ?? "Rental request"}</h3>

        <span className={`status status-${status}`}>
          {status.replace("_", " ")}
        </span>
      </div>

      <div className="request-details">
        <p>
          <strong>Transaction ID:</strong> {transaction.id}
        </p>
        <p>
          <strong>Consumer ID:</strong> {transaction.consumerId}
        </p>
        <p>
          <strong>Quantity:</strong> {transaction.quantity}
        </p>
        <p>
          <strong>Total price:</strong> {formatPrice(transaction.totalPrice)}
        </p>

        {requestDetails?.startDate && (
          <p>
            <strong>Rental period:</strong>{" "}
            {formatDate(requestDetails.startDate)} –{" "}
            {formatDate(requestDetails.endDate)}
          </p>
        )}

        {listingSnapshot?.collectionLocation && (
          <p>
            <strong>Collection:</strong> {listingSnapshot.collectionLocation}
          </p>
        )}

        {transaction.consumerNote && (
          <p>
            <strong>Consumer note:</strong> {transaction.consumerNote}
          </p>
        )}

        {transaction.expired && (
          <p className="warning-message">This request has expired.</p>
        )}

        {transaction.overdue && (
          <p className="warning-message">This rental is overdue.</p>
        )}
      </div>

      <div className="request-actions">
        <button
          type="button"
          onClick={handleViewDetails}
          disabled={detailsLoading}
        >
          {detailsLoading
            ? "Loading details..."
            : showDetails
              ? "Hide Details"
              : "View Details"}
        </button>

        {status === "pending" && (
          <>
            <button
              type="button"
              disabled={saving || transaction.expired}
              onClick={() => onChangeStatus(transaction.id, "confirmed")}
            >
              Confirm
            </button>

            <button
              type="button"
              disabled={saving}
              onClick={() => onChangeStatus(transaction.id, "rejected")}
            >
              Reject
            </button>
          </>
        )}

        {status === "confirmed" && (
          <button
            type="button"
            disabled={saving || transaction.expired}
            onClick={() => onChangeStatus(transaction.id, "in_progress")}
          >
            Start Fulfilment
          </button>
        )}

        {status === "in_progress" && (
          <button
            type="button"
            disabled={saving}
            onClick={() => onChangeStatus(transaction.id, "completed")}
          >
            Complete
          </button>
        )}
      </div>

      {detailsError && (
        <p role="alert" className="error-message">
          {detailsError}
        </p>
      )}

      {showDetails && details && (
        <section className="transaction-full-details">
          <h4>Transaction Details</h4>

          <p>
            <strong>Listing ID:</strong> {details.listingId}
          </p>
          <p>
            <strong>Provider ID:</strong> {details.providerId}
          </p>
          <p>
            <strong>Availability ID:</strong> {details.availabilityId}
          </p>
          <p>
            <strong>Unit price:</strong> {formatPrice(details.unitPrice)}
          </p>
          <p>
            <strong>Created:</strong> {formatDate(details.createdAt)}
          </p>
          <p>
            <strong>Last updated:</strong> {formatDate(details.updatedAt)}
          </p>

          <h4>Status History</h4>

          <ul>
            {details.statusHistory?.map((entry, index) => (
              <li key={`${entry.status}-${index}`}>
                <strong>{entry.status.replace("_", " ")}</strong>
                {" — "}
                {formatDate(entry.changedAt)}
                <br />
                Changed by: {entry.changedBy}
                {entry.reason && ` — ${entry.reason}`}
              </li>
            ))}
          </ul>
        </section>
      )}
    </article>
  );
}
