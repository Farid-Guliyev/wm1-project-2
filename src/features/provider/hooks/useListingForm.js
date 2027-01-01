import { useState, useMemo, useCallback } from "react";


// Backend price qəpiklə saxlayır.
// 10.50 AZN -> 1050 qəpik
export function aznToQepik(value) {
  const amount = Number(value);

  if (!Number.isFinite(amount)) {
    return NaN;
  }

  return Math.round(amount * 100);
}

// 1050 qəpik -> 10.50 AZN
export function qepikToAzn(value) {
  return (Number(value) / 100).toFixed(2);
}

const createInitialValues = (listing = null) => ({
  title: listing?.title ?? "",
  description: listing?.description ?? "",
  categoryId: listing?.categoryId ?? "",
  price: listing ? qepikToAzn(listing.price) : "",
  isFree: listing ? listing.price === 0 : false,
  quantity: String(listing?.quantity ?? 1),

  condition: listing?.attributes?.condition ?? "good",
  maxRentalDays: String(listing?.attributes?.maxRentalDays ?? 1),
  collectionLocation: listing?.attributes?.collectionLocation ?? "",
  restrictions: listing?.attributes?.restrictions ?? "",
});

export default function useListingForm(initialListing = null) {
  const [formData, setFormData] = useState(() =>
    createInitialValues(initialListing),
  );

  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Bir input-un dəyərini dəyişir.
  const setField = useCallback((name, value) => {
    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));

    setErrors((previous) => ({
      ...previous,
      [name]: "",
    }));
  }, []);

  // Birbaşa input onChange üçün.
  const handleChange = useCallback(
    (event) => {
      const { name, value, type, checked } = event.target;

      setField(name, type === "checkbox" ? checked : value);
    },
    [setField],
  );

  // Form validation.
  const validate = useCallback(() => {
    const newErrors = {};

    if (formData.title.trim().length < 3) {
      newErrors.title = "Title ən azı 3 simvol olmalıdır.";
    } else if (formData.title.length > 120) {
      newErrors.title = "Title maksimum 120 simvol ola bilər.";
    }

    if (!formData.description.trim()) {
      newErrors.description = "Description boş ola bilməz.";
    } else if (formData.description.length > 2000) {
      newErrors.description = "Description maksimum 2000 simvol ola bilər.";
    }

    if (!formData.categoryId) {
      newErrors.categoryId = "Category seçilməlidir.";
    }

    if (!formData.isFree) {
      const pricePattern = /^\d+(\.\d{1,2})?$/;

      if (!pricePattern.test(formData.price)) {
        newErrors.price = "Qiyməti düzgün daxil edin. Məsələn: 10.50";
      } else if (Number(formData.price) < 0) {
        newErrors.price = "Qiymət mənfi ola bilməz.";
      }
    }

    const quantity = Number(formData.quantity);

    if (!Number.isInteger(quantity) || quantity < 1) {
      newErrors.quantity = "Quantity ən azı 1 olan tam ədəd olmalıdır.";
    }

    const maxRentalDays = Number(formData.maxRentalDays);

    if (!Number.isInteger(maxRentalDays) || maxRentalDays < 1) {
      newErrors.maxRentalDays = "Maximum rental days ən azı 1 olmalıdır.";
    }

    const validConditions = ["new", "excellent", "good", "fair", "poor"];

    if (!validConditions.includes(formData.condition)) {
      newErrors.condition = "Condition düzgün seçilməyib.";
    }

    if (!formData.collectionLocation.trim()) {
      newErrors.collectionLocation = "Pickup location daxil edilməlidir.";
    }

    if (formData.restrictions.length > 2000) {
      newErrors.restrictions = "Restrictions maksimum 2000 simvol ola bilər.";
    }

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  }, [formData]);

  // Form məlumatlarını backend formatına çevirir.
  const getPayload = useCallback(() => {
    if (!validate()) {
      return null;
    }

    return {
      title: formData.title.trim(),
      description: formData.description.trim(),
      categoryId: formData.categoryId,

      // Backend qəpik qəbul edir.
      price: formData.isFree ? 0 : aznToQepik(formData.price),

      quantity: Number(formData.quantity),

      // Backend validation images array gözləyir.
      images: [],

      status: "active",

      attributes: {
        condition: formData.condition,
        maxRentalDays: Number(formData.maxRentalDays),
        collectionLocation: formData.collectionLocation.trim(),
        restrictions: formData.restrictions.trim() || null,
      },
    };
  }, [formData, validate]);

  const resetForm = useCallback(() => {
    setFormData(createInitialValues(initialListing));
    setErrors({});
    setIsSubmitting(false);
  }, [initialListing]);

  const isValid = useMemo(() => Object.keys(errors).length === 0, [errors]);

  return {
    formData,
    errors,
    isValid,
    isSubmitting,

    setField,
    handleChange,
    validate,
    getPayload,
    resetForm,

    setIsSubmitting,
  };
}
