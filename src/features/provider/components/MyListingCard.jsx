import { Link } from "react-router";
import StatusActions from "./StatusActions";

function formatPrice(price) {
  return `${(price / 100).toFixed(2)} AZN`;
}

export default function MyListingCard({
  listing,
  onChangeStatus,
  onArchive,
  saving,
}) {
  const isArchived = listing.status === "archived";

  return (
    <article className="listing-card">
      <div className="listing-card-header">
        <h3>{listing.title}</h3>

        <span className={`status status-${listing.status}`}>
          {listing.status}
        </span>
      </div>

      <p>{listing.description}</p>

      <div className="listing-details">
        <p>
          <strong>Price:</strong>{" "}
          {listing.price === 0 ? "Free" : `${formatPrice(listing.price)} / day`}
        </p>

        <p>
          <strong>Quantity:</strong> {listing.quantity}
        </p>

        <p>
          <strong>Condition:</strong>{" "}
          {listing.attributes?.condition ?? "Not specified"}
        </p>

        <p>
          <strong>Maximum rental:</strong>{" "}
          {listing.attributes?.maxRentalDays ?? "N/A"} days
        </p>

        <p>
          <strong>Pickup:</strong>{" "}
          {listing.attributes?.collectionLocation ?? "Not specified"}
        </p>
      </div>

      {!isArchived ? (
        <>
          <div className="listing-links">
            <Link to={`/listings/${listing.id}/edit`}>Edit Listing</Link>

            <Link to={`/listings/${listing.id}/availability`}>
              Manage Availability
            </Link>
          </div>

          <StatusActions
            listing={listing}
            onChangeStatus={onChangeStatus}
            onArchive={onArchive}
            saving={saving}
          />
        </>
      ) : (
        <p className="archived-message">This listing has been archived.</p>
      )}
    </article>
  );
}
