import { useState } from "react";

export default function AvailabilityEditor({
  onCreate,
  loading,
  availability,
}) {
  const [capacity, setCapacity] = useState("1");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [validationError, setValidationError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setValidationError("");

    // Validate dates
    if (!startDate || !endDate || startDate > endDate) {
      setValidationError("Please select a valid date range.");
      return;
    }

    // Validate capacity
    if (!Number.isInteger(Number(capacity)) || Number(capacity) < 1) {
      setValidationError("Capacity must be a positive integer.");
      return;
    }

    // Check overlapping active periods
    const hasOverlap = availability.some((item) => {
      if (item.status !== "active") return false;

      const existingStart = String(item.startDate).slice(0, 10);
      const existingEnd = String(item.endDate).slice(0, 10);

      return startDate <= existingEnd && endDate >= existingStart;
    });

    if (hasOverlap) {
      setValidationError("Rental periods cannot overlap.");
      return;
    }

    const success = await onCreate({
      capacity: Number(capacity),
      status: "active",
      startDate,
      endDate,
    });

    if (success) {
      setCapacity("1");
      setStartDate("");
      setEndDate("");
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <h2>Create Availability</h2>

      {validationError && (
        <p role="alert">{validationError}</p>
      )}

      <div>
        <label htmlFor="capacity">Capacity</label>
        <input
          id="capacity"
          type="number"
          min="1"
          step="1"
          value={capacity}
          onChange={(e) => {
            setCapacity(e.target.value);
            setValidationError("");
          }}
          required
        />
      </div>

      <div>
        <label htmlFor="startDate">Start Date</label>
        <input
          id="startDate"
          type="date"
          value={startDate}
          onChange={(e) => {
            setStartDate(e.target.value);
            setValidationError("");
          }}
          required
        />
      </div>

      <div>
        <label htmlFor="endDate">End Date</label>
        <input
          id="endDate"
          type="date"
          min={startDate || undefined}
          value={endDate}
          onChange={(e) => {
            setEndDate(e.target.value);
            setValidationError("");
          }}
          required
        />
      </div>

      <button type="submit" disabled={loading}>
        {loading ? "Creating..." : "Create Availability"}
      </button>
    </form>
  );
}