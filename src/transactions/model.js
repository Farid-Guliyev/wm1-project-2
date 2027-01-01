export const statusLabels = {
  pending: 'Pending',
  confirmed: 'Confirmed',
  rejected: 'Rejected',
  withdrawn: 'Withdrawn',
  cancelled: 'Cancelled',
  in_progress: 'Collected',
  completed: 'Returned',
}

export const money = amount => `${(amount / 100).toFixed(2)} AZN`

// Calendar dates use the supplied API's Baku time, independent of browser location.
export function todayInBaku() {
  return new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Baku' }).format(new Date())
}

export function allowedActions(rental, userId, today) {
  const owner = rental.providerId === userId
  if (!owner && rental.consumerId !== userId) return []

  const { startDate, endDate } = rental.requestDetails
  switch (rental.status) {
    case 'pending':
      if (!owner) return ['withdrawn']
      return rental.expired || today > startDate ? ['rejected'] : ['confirmed', 'rejected']
    case 'confirmed':
      if (owner && !rental.expired && startDate <= today && today <= endDate) {
        return ['in_progress', 'cancelled']
      }
      return ['cancelled']
    case 'in_progress':
      return owner ? ['completed'] : []
    default:
      return []
  }
}
