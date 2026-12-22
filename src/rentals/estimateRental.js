const dayMs = 24 * 60 * 60 * 1000

// Use calendar dates at UTC midnight so a clock change cannot add or lose a day.
function dateMs(date) {
  const time = Date.parse(date + 'T00:00:00Z')
  if (!Number.isFinite(time) || new Date(time).toISOString().slice(0, 10) !== date) {
    return NaN
  }
  return time
}

export function estimateRental(listing, { startDate, endDate, quantity }, today) {
  const start = dateMs(startDate)
  const end = dateMs(endDate)

  if (!Number.isFinite(start) || !Number.isFinite(end)) {
    return { error: 'Choose valid start and end dates.' }
  }
  if (startDate < today) return { error: 'Choose today or a later start date.' }
  if (end < start) return { error: 'Return on or after the start date.' }

  const days = (end - start) / dayMs + 1
  const limit = listing.attributes.maxRentalDays
  if (days > limit) {
    return { error: `This listing allows up to ${limit} ${limit === 1 ? 'day' : 'days'}.` }
  }
  if (!Number.isInteger(quantity) || quantity < 1 || quantity > listing.quantity) {
    return { error: `Enter a whole number from 1 to ${listing.quantity}.` }
  }

  // The API stores money in qəpik. Convert to AZN only when displaying the price.
  return { days, totalPrice: listing.price * days * quantity }
}
