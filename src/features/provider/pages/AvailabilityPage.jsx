import { useParams } from "react-router";
import useAvailability from "../hooks/useAvailability.js";
import AvailabilityEditor from "../components/AvailabilityEditor.jsx";

export default function AvailabilityPage({ userId }) {
  const { id } = useParams();

  const {
    availability,
    loading,
    error,
    createAvailability,
    updateAvailability,
  } = useAvailability(id, userId);

  return (
    <main>
      <h1>Manage Availability</h1>

      <p>Listing ID: {id}</p>

      {error && <p role="alert">{error}</p>}

      <AvailabilityEditor
        onCreate={createAvailability}
        loading={loading}
        availability={availability}
      />
      <hr />

      <h2>Existing Availability</h2>

      {loading ? (
        <p>Loading availability...</p>
      ) : availability.length === 0 ? (
        <p>No availability periods found.</p>
      ) : (
        availability.map((item) => (
          <article key={item.id}>
            <h3>
              {item.startDate} – {item.endDate}
            </h3>

            <p>Capacity: {item.capacity}</p>
            <p>Status: {item.status}</p>

            {item.availableQuantity !== undefined && (
              <p>Available quantity: {item.availableQuantity}</p>
            )}

            <button
              type="button"
              onClick={() =>
                updateAvailability(
                  item.id,
                  item.status === "active" ? "inactive" : "active",
                )
              }
            >
              {item.status === "active" ? "Deactivate" : "Activate"}
            </button>
          </article>
        ))
      )}
    </main>
  );
}
