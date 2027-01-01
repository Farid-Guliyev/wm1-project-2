import { Link } from "react-router";
import { useMyListings } from "../hooks/useMyListings";

function formatPrice(price) {
  return `${(price / 100).toFixed(2)} AZN`;
}

function ListingCard({ listing, onChangeStatus, onArchive, saving }) {
  const isArchived = listing.status === "archived";
  const isActive = listing.status === "active";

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
        <div className="listing-actions">
          <Link to={`/listings/${listing.id}/edit`}>Edit Listing</Link>

          <Link to={`/listings/${listing.id}/availability`}>
            Manage Availability
          </Link>

          <button
            type="button"
            disabled={saving}
            onClick={() =>
              onChangeStatus(listing.id, isActive ? "inactive" : "active")
            }
          >
            {isActive ? "Deactivate" : "Activate"}
          </button>

          <button
            type="button"
            disabled={saving}
            onClick={() => onArchive(listing.id)}
          >
            Archive
          </button>
        </div>
      ) : (
        <p className="archived-message">This listing has been archived.</p>
      )}
    </article>
  );
}

export default function MyListingsPage({ userId }) {
  const { listings, loading, error, saving, refresh, archive, changeStatus } =
    useMyListings(userId);

  const handleChangeStatus = async (listingId, status) => {
    try {
      await changeStatus(listingId, status);
    } catch {
      // Error is already stored in the hook.
    }
  };

  const handleArchive = async (listingId) => {
    const confirmed = window.confirm(
      "Are you sure you want to archive this listing?",
    );

    if (!confirmed) return;

    try {
      await archive(listingId);
    } catch {
      // Error is already stored in the hook.
    }
  };

  if (loading) {
    return <p>Loading your listings...</p>;
  }

  return (
    <main className="my-listings-page">
      <header className="page-header">
        <div>
          <h1>My Listings</h1>
          <p>Manage the items you share with other students.</p>
        </div>

        <Link to="/listings/new" className="create-listing-button">
          Create Listing
        </Link>
      </header>

      {error && (
        <div role="alert" className="error-message">
          <p>{error}</p>
          <button type="button" onClick={() => refresh()}>
            Try Again
          </button>
        </div>
      )}

      {!error && listings.length === 0 && (
        <div className="empty-state">
          <h2>No listings yet</h2>
          <p>You haven't created any listings.</p>

          <Link to="/listings/new">Create your first listing</Link>
        </div>
      )}

      {listings.length > 0 && (
        <>
          <p className="listing-count">Total listings: {listings.length}</p>

          <section className="listings-grid">
            {listings.map((listing) => (
              <ListingCard
                key={listing.id}
                listing={listing}
                onChangeStatus={handleChangeStatus}
                onArchive={handleArchive}
                saving={saving}
              />
            ))}
          </section>
        </>
      )}
    </main>
  );
}
