import test from 'node:test'
import assert from 'node:assert/strict'
import { allowedActions } from '../src/transactions/model.js'
import { getAllPages } from '../src/api/transactions.js'

const rental = {
  providerId: 'owner', consumerId: 'borrower',
  requestDetails: { startDate: '2027-01-03', endDate: '2027-01-05' },
}
const actions = (status, user, day = '03') =>
  allowedActions({ ...rental, status }, user, '2027-01-' + day)

test('pending decisions are role-specific and approval expires after the start date', () => {
  assert.deepEqual(actions('pending', 'owner'), ['confirmed', 'rejected'])
  assert.deepEqual(actions('pending', 'owner', '04'), ['rejected'])
  assert.deepEqual(actions('pending', 'borrower'), ['withdrawn'])
  assert.deepEqual(actions('pending', 'stranger'), [])
})

test('both sides can cancel, but only owners can record collection during the rental', () => {
  assert.deepEqual(actions('confirmed', 'borrower'), ['cancelled'])
  for (const day of ['03', '05']) {
    assert.deepEqual(actions('confirmed', 'owner', day), ['in_progress', 'cancelled'])
  }
  for (const day of ['02', '06']) {
    assert.deepEqual(actions('confirmed', 'owner', day), ['cancelled'])
  }
})

test('late returns are allowed and final states have no actions', () => {
  assert.deepEqual(actions('in_progress', 'owner', '06'), ['completed'])
  assert.deepEqual(actions('in_progress', 'borrower'), [])
  for (const status of ['completed', 'withdrawn', 'rejected', 'cancelled']) {
    assert.deepEqual(actions(status, 'owner'), [])
    assert.deepEqual(actions(status, 'borrower'), [])
  }
})

test('pagination keeps the account header and includes the last page', async t => {
  t.mock.method(globalThis, 'fetch', async (url, options) => {
    assert.equal(options.headers['X-User-Id'], 'owner')
    const query = new URL(url, 'http://localhost').searchParams
    assert.equal(query.get('limit'), '1')
    const page = Number(query.get('page'))
    return Response.json({ data: [page], pagination: { hasNextPage: page < 3 } })
  })
  assert.deepEqual(await getAllPages('/transactions', 'owner', undefined, 1), [1, 2, 3])
})
