import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router";

import { api } from "../../../api/client.js";
import ListingForm from "../components/ListingForm.jsx";

export default function ListingFormPage({ userId }) {
  const { id } = useParams();
  const navigate = useNavigate();

  const isEditing = Boolean(id);

  const [categories, setCategories] = useState([]);
  const [listing, setListing] = useState(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Categories və edit zamanı listing məlumatlarını yükləyirik.
  useEffect(() => {
    const controller = new AbortController();

    async function loadData() {
      try {
        setLoading(true);
        setError("");

        const categoriesResponse = await api("/categories", {
          userId,
          signal: controller.signal,
        });

        setCategories(categoriesResponse.data);

        if (isEditing) {
          const listingResponse = await api(`/listings/${id}`, {
            userId,
            signal: controller.signal,
          });

          // Başqa istifadəçinin listing-ini edit etməyə icazə vermirik.
          if (listingResponse.data.providerId !== userId) {
            setError("You are not allowed to edit this listing.");
            return;
          }

          if (listingResponse.data.status === "archived") {
            setError("Archived listings cannot be edited.");
            return;
          }

          setListing(listingResponse.data);
        }
      } catch (err) {
        if (!controller.signal.aborted) {
          setError(err.message || "Failed to load listing data.");
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    loadData();

    return () => controller.abort();
  }, [id, isEditing, userId]);

  // Create və Edit əməliyyatları.
  async function handleSubmit(payload) {
    setError("");

    try {
      if (isEditing) {
        await api(`/listings/${id}`, {
          method: "PATCH",
          userId,
          body: payload,
        });
      } else {
        await api("/listings", {
          method: "POST",
          userId,
          body: payload,
        });
      }

      navigate("/my-listings");
    } catch (err) {
      setError(err.message || "Failed to save listing.");
      throw err;
    }
  }

  if (loading) {
    return <p>Loading listing form...</p>;
  }

  if (error && isEditing && !listing) {
    return (
      <main>
        <p role="alert">{error}</p>
        <button onClick={() => navigate("/my-listings")}>
          Back to My Listings
        </button>
      </main>
    );
  }

  return (
    <main className="listing-form-page">
      <h1>{isEditing ? "Edit Listing" : "Create Listing"}</h1>

      {error && (
        <p role="alert" className="error">
          {error}
        </p>
      )}

      <ListingForm
        initialListing={listing}
        categories={categories}
        onSubmit={handleSubmit}
        submitLabel={isEditing ? "Save Changes" : "Create Listing"}
      />

      <button type="button" onClick={() => navigate("/my-listings")}>
        Cancel
      </button>
    </main>
  );
}
