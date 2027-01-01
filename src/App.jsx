import { useEffect, useState } from "react";
import { Link, Route, Routes } from "react-router";
import { api } from "./api/client.js";
import MyListingsPage from "./features/provider/pages/MyListingsPage.jsx";
import ListingFormPage from "./features/provider/pages/ListingFormPage.jsx";
import AvailabilityPage from "./features/provider/pages/AvailabilityPage.jsx";
import ProviderRequestsPage from "./features/provider/pages/ProviderRequestsPage.jsx";

function Home() {
  const [status, setStatus] = useState("Checking the local API…");

  useEffect(() => {
    const controller = new AbortController();
    api("/meta", { signal: controller.signal })
      .then(({ scenario }) => {
        setStatus(
          scenario === "campus-share"
            ? "CampusShare API connected"
            : "Set SCENARIO=campus-share and restart the API.",
        );
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          setStatus("Start the API on port 3001 and refresh this page.");
        }
      });
    return () => controller.abort();
  }, []);

  return (
    <main className="starter">
      <h1>CampusShare</h1>
      <p>Borrow, lend and rent equipment on campus.</p>
      <p role="status">{status}</p>
    </main>
  );
}

export default function App() {
  const userId = "usr-001";
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/my-listings" element={<MyListingsPage userId={userId} />} />
      <Route
        path="/listings/new"
        element={<ListingFormPage userId={userId} />}
      />
      <Route
        path="/listings/:id/edit"
        element={<ListingFormPage userId={userId} />}
      />
      <Route
        path="/listings/:id/availability"
        element={<AvailabilityPage userId={userId} />}
      />
      <Route
        path="/provider/requests"
        element={<ProviderRequestsPage userId={userId} />}
      />
      <Route
        path="*"
        element={
          <main className="starter">
            <h1>Page not found</h1>
            <Link to="/">Back to CampusShare</Link>
          </main>
        }
      />
    </Routes>
  );
}
