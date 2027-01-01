export function rentalStats(transactions, userId) {
  const stats = { borrowed: 0, lent: 0, overdue: 0, earnings: 0 }

  for (const rental of transactions) {
    // Count equipment only after collection, even if the rental is free.
    if (rental.status !== 'in_progress' && rental.status !== 'completed') continue

    if (rental.consumerId === userId) {
      stats.borrowed += rental.quantity
      if (rental.overdue) stats.overdue++
    }
    if (rental.providerId === userId) {
      stats.lent += rental.quantity
      if (rental.status === 'completed') stats.earnings += rental.totalPrice
    }
  }
  return stats
}

export function groupRentals(transactions, userId, today) {
  const pending = []
  const current = []
  const upcoming = []
  const history = []

  for (const rental of transactions) {
    if (rental.expired) {
      pending.push(rental)
    } else if (rental.status === 'pending') {
      if (rental.providerId === userId) pending.push(rental)
    } else if (rental.status === 'confirmed' && rental.requestDetails.startDate > today) {
      upcoming.push(rental)
    } else if (rental.status === 'in_progress' || rental.status === 'confirmed') {
      current.push(rental)
    } else {
      history.push(rental)
    }
  }

  upcoming.sort((a, b) => a.requestDetails.startDate.localeCompare(b.requestDetails.startDate))
  return { pending, current, upcoming, history }
}
