import test from 'node:test'
import assert from 'node:assert/strict'
import { estimateRental } from '../src/rentals/estimateRental.js'

const listing = { price: 1000, quantity: 3, attributes: { maxRentalDays: 7 } }
const dates = { startDate: '2028-02-28', endDate: '2028-03-01', quantity: 2 }
const today = '2028-02-28'

test('counts the pickup and return dates, including leap day', () => {
  assert.deepEqual(estimateRental(listing, dates, today), { days: 3, totalPrice: 6000 })
})

test('a same-day rental costs one day per unit, down to the qəpik', () => {
  const request = { ...dates, endDate: dates.startDate }
  assert.deepEqual(estimateRental({ ...listing, price: 105 }, request, today),
    { days: 1, totalPrice: 210 })
})

test('free loans stay free at the duration and quantity limits', () => {
  const request = { ...dates, endDate: '2028-03-05', quantity: 3 }
  assert.deepEqual(estimateRental({ ...listing, price: 0 }, request, today),
    { days: 7, totalPrice: 0 })
})

test('rejects missing, invalid, past, reversed and overlong periods', () => {
  for (const change of [
    { startDate: '' }, { endDate: '2028-02-30' }, { startDate: '2028-02-27' },
    { startDate: '2028-03-02' }, { endDate: '2028-03-06' },
  ]) {
    assert.ok(estimateRental(listing, { ...dates, ...change }, today).error)
  }
})

test('rejects zero, negative, fractional and excess quantities', () => {
  for (const quantity of [0, -1, 1.5, 4]) {
    assert.ok(estimateRental(listing, { ...dates, quantity }, today).error)
  }
})
