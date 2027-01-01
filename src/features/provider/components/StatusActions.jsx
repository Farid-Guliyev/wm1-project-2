export default function StatusActions({
  listing,
  onChangeStatus,
  onArchive,
  saving,
}) {
  const isActive = listing.status === "active";
  const isArchived = listing.status === "archived";

  if (isArchived) {
    return null;
  }

  return (
    <div className="listing-actions">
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
  );
}
