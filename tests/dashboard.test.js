import test from 'node:test'
import assert from 'node:assert/strict'
import { groupRentals, rentalStats } from '../src/transactions/dashboard.js'

const loan = { providerId: 'me', consumerId: 'other', quantity: 2, totalPrice: 845 }
const borrowed = { ...loan, providerId: 'other', consumerId: 'me' }

test('counts collected units by role and only earns the locked total on return', () => {
  const rows = [
    { ...loan, status: 'pending' },
    { ...loan, status: 'cancelled' },
    { ...borrowed, status: 'confirmed' },
    { ...borrowed, status: 'in_progress', overdue: true, quantity: 3 },
    { ...borrowed, status: 'completed' },
    { ...loan, status: 'in_progress', overdue: true },
    { ...loan, status: 'completed', totalPrice: 0 },
    { ...loan, status: 'completed' },
  ]
  assert.deepEqual(rentalStats(rows, 'me'), { borrowed: 5, lent: 6, overdue: 1, earnings: 845 })
})

test('separates incoming decisions, ongoing loans, future bookings and past records', () => {
  const incoming = { ...loan, status: 'pending' }
  const outgoing = { ...borrowed, status: 'pending' }
  const pickup = { status: 'confirmed', requestDetails: { startDate: '2027-01-03' } }
  const future = { status: 'confirmed', requestDetails: { startDate: '2027-01-04' } }
  const expired = { status: 'confirmed', expired: true }
  const late = { status: 'in_progress', overdue: true }
  const rejected = { status: 'rejected' }
  const rows = [incoming, outgoing, pickup, future, late, expired, rejected]
  assert.deepEqual(groupRentals(rows, 'me', '2027-01-03'), {
    pending: [incoming, expired], current: [pickup, late], upcoming: [future], history: [rejected],
  })
})
