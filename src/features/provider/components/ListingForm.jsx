import useListingForm from "../hooks/useListingForm.js";

export default function ListingForm({
  initialListing = null,
  categories = [],
  onSubmit,
  submitLabel = "Create Listing",
}) {
  const {
    formData,
    errors,
    isSubmitting,
    handleChange,
    getPayload,
    setIsSubmitting,
  } = useListingForm(initialListing);

  async function handleSubmit(event) {
    event.preventDefault();

    const payload = getPayload();

    if (!payload) return;

    try {
      setIsSubmitting(true);
      await onSubmit(payload);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="listing-form">
      <h2>{initialListing ? "Edit Listing" : "Create Listing"}</h2>

      {/* Title */}
      <div className="form-group">
        <label htmlFor="title">Title</label>

        <input
          id="title"
          name="title"
          type="text"
          value={formData.title}
          onChange={handleChange}
          placeholder="Enter listing title"
        />

        {errors.title && <p className="error">{errors.title}</p>}
      </div>

      {/* Description */}
      <div className="form-group">
        <label htmlFor="description">Description</label>

        <textarea
          id="description"
          name="description"
          value={formData.description}
          onChange={handleChange}
          placeholder="Describe your item"
          rows={4}
        />

        {errors.description && <p className="error">{errors.description}</p>}
      </div>

      {/* Category */}
      <div className="form-group">
        <label htmlFor="categoryId">Category</label>

        <select
          id="categoryId"
          name="categoryId"
          value={formData.categoryId}
          onChange={handleChange}
        >
          <option value="">Select category</option>

          {categories.map((category) => (
            <option key={category.id} value={category.id}>
              {category.name}
            </option>
          ))}
        </select>

        {errors.categoryId && <p className="error">{errors.categoryId}</p>}
      </div>

      {/* Free loan */}
      <div className="form-group">
        <label>
          <input
            type="checkbox"
            name="isFree"
            checked={formData.isFree}
            onChange={handleChange}
          />
          Available for free loan
        </label>
      </div>

      {/* Price */}
      {!formData.isFree && (
        <div className="form-group">
          <label htmlFor="price">Price (AZN per day)</label>

          <input
            id="price"
            name="price"
            type="number"
            min="0"
            step="0.01"
            value={formData.price}
            onChange={handleChange}
            placeholder="Example: 10.50"
          />

          {errors.price && <p className="error">{errors.price}</p>}
        </div>
      )}

      {/* Quantity */}
      <div className="form-group">
        <label htmlFor="quantity">Quantity</label>

        <input
          id="quantity"
          name="quantity"
          type="number"
          min="1"
          step="1"
          value={formData.quantity}
          onChange={handleChange}
        />

        {errors.quantity && <p className="error">{errors.quantity}</p>}
      </div>

      {/* Condition */}
      <div className="form-group">
        <label htmlFor="condition">Condition</label>

        <select
          id="condition"
          name="condition"
          value={formData.condition}
          onChange={handleChange}
        >
          <option value="new">New</option>
          <option value="excellent">Excellent</option>
          <option value="good">Good</option>
          <option value="fair">Fair</option>
          <option value="poor">Poor</option>
        </select>

        {errors.condition && <p className="error">{errors.condition}</p>}
      </div>

      {/* Maximum rental days */}
      <div className="form-group">
        <label htmlFor="maxRentalDays">Maximum Rental Days</label>

        <input
          id="maxRentalDays"
          name="maxRentalDays"
          type="number"
          min="1"
          step="1"
          value={formData.maxRentalDays}
          onChange={handleChange}
        />

        {errors.maxRentalDays && (
          <p className="error">{errors.maxRentalDays}</p>
        )}
      </div>

      {/* Collection location */}
      <div className="form-group">
        <label htmlFor="collectionLocation">Pickup Location</label>

        <input
          id="collectionLocation"
          name="collectionLocation"
          type="text"
          value={formData.collectionLocation}
          onChange={handleChange}
          placeholder="Where can students collect the item?"
        />

        {errors.collectionLocation && (
          <p className="error">{errors.collectionLocation}</p>
        )}
      </div>

      {/* Restrictions */}
      <div className="form-group">
        <label htmlFor="restrictions">Restrictions (optional)</label>

        <textarea
          id="restrictions"
          name="restrictions"
          value={formData.restrictions}
          onChange={handleChange}
          placeholder="Any rules or restrictions?"
          rows={3}
        />

        {errors.restrictions && <p className="error">{errors.restrictions}</p>}
      </div>

      {/* Submit */}
      <button type="submit" disabled={isSubmitting}>
        {isSubmitting ? "Saving..." : submitLabel}
      </button>
    </form>
  );
}
