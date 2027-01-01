import { Link } from "react-router";
import { useMyListings } from "../hooks/useMyListings";
import MyListingCard from "../components/MyListingCard";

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
          <p className="listing-count">
            Total listings: {listings.length}
          </p>

          <section className="listings-grid">
            {listings.map((listing) => (
              <MyListingCard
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