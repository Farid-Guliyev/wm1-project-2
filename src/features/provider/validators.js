
const CONDITIONS = ['new', 'excellent', 'good', 'fair', 'poor'];

export function validateListing(values) {
  const errors = {};

  const title = values.title?.trim() ?? '';
  const description = values.description?.trim() ?? '';
  const categoryId = values.categoryId?.trim() ?? '';
  const collectionLocation =
    values.collectionLocation?.trim() ?? '';

  const price = Number(values.price);
  const quantity = Number(values.quantity);
  const maxRentalDays = Number(values.maxRentalDays);

  if (title.length < 3 || title.length > 120) {
    errors.title = 'Title must contain 3–120 characters.';
  }

  if (!description) {
    errors.description = 'Description is required.';
  }

  if (!categoryId) {
    errors.categoryId = 'Please select a category.';
  }

  if (!Number.isFinite(price) || price < 0) {
    errors.price = 'Price must be zero or a positive number.';
  }

  if (!Number.isInteger(quantity) || quantity < 1) {
    errors.quantity = 'Quantity must be at least 1.';
  }

  if (
    !Number.isInteger(maxRentalDays) ||
    maxRentalDays < 1
  ) {
    errors.maxRentalDays =
      'Maximum rental duration must be at least 1 day.';
  }

  if (!CONDITIONS.includes(values.condition)) {
    errors.condition = 'Please select a valid condition.';
  }

  if (!collectionLocation) {
    errors.collectionLocation =
      'Collection location is required.';
  }

  if (
    values.images !== undefined &&
    (!Array.isArray(values.images) ||
      !values.images.every(image => typeof image === 'string'))
  ) {
    errors.images = 'Images must be a list of valid image URLs.';
  }

  return errors;
}

export function validateAvailability(values, listingQuantity) {
  const errors = {};

  if (!values.startDate) {
    errors.startDate = 'Start date is required.';
  }

  if (!values.endDate) {
    errors.endDate = 'End date is required.';
  }

  if (
    values.startDate &&
    values.endDate &&
    values.startDate > values.endDate
  ) {
    errors.endDate =
      'End date cannot be earlier than start date.';
  }

  const capacity = Number(values.capacity);

  if (
    !Number.isInteger(capacity) ||
    capacity < 1 ||
    capacity > listingQuantity
  ) {
    errors.capacity =
      `Capacity must be between 1 and ${listingQuantity}.`;
  }

  return errors;
}

// Convert AZN entered in the form to integer qəpik for the API.
export function aznToQepik(value) {
  const amount = Number(value);

  if (!Number.isFinite(amount) || amount < 0) {
    throw new Error('Invalid price.');
  }

  return Math.round(amount * 100);
}

// Convert integer qəpik from the API to AZN for display.
export function qepikToAzn(value) {
  return Number(value) / 100;
}

// Convert form values into the backend listing format.
export function buildListingPayload(values) {
  return {
    title: values.title.trim(),
    description: values.description.trim(),
    categoryId: values.categoryId,
    images: values.images ?? [],
    price: aznToQepik(values.price),
    quantity: Number(values.quantity),
    status: values.status ?? 'active',
    attributes: {
      condition: values.condition,
      maxRentalDays: Number(values.maxRentalDays),
      collectionLocation: values.collectionLocation.trim(),
      restrictions: values.restrictions?.trim() ?? '',
    },
  };
}
