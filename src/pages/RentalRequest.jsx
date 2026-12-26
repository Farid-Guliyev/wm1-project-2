import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router'
import { api } from '../api/client.js'
import { estimateRental } from '../rentals/estimateRental.js'
import './RentalRequest.css'

function price(amount) {
  return amount === 0 ? 'Free' : `${(amount / 100).toFixed(2)} AZN`
}

function RentalEstimate({ listing, timezone }) {
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')
  const [quantity, setQuantity] = useState('1')
  const today = new Intl.DateTimeFormat('sv-SE', { timeZone: timezone }).format(new Date())
  const estimate = startDate && endDate
    ? estimateRental(listing, { startDate, endDate, quantity: Number(quantity) }, today)
    : null

  return (
    <>
      <h1>{listing.title}</h1>
      <p>{listing.price ? `${price(listing.price)} per unit per day` : 'Free to borrow'}</p>
      <fieldset className="rental-fields">
        <legend>Rental estimate</legend>
        <label>
          Pickup date
          <input type="date" min={today} value={startDate}
            onChange={event => setStartDate(event.target.value)} />
        </label>
        <label>
          Return date
          <input type="date" min={startDate || today} value={endDate}
            onChange={event => setEndDate(event.target.value)} />
        </label>
        <label>
          Quantity
          <input type="number" min="1" max={listing.quantity} value={quantity}
            onChange={event => setQuantity(event.target.value)} />
        </label>
      </fieldset>
      <small>Both dates count toward the {listing.attributes.maxRentalDays}-day limit.</small>
      <div className="rental-total" role="status">
        {!estimate ? 'Choose both dates to see your estimate.' : estimate.error || (
          <>
            <span>{estimate.days} {estimate.days === 1 ? 'day' : 'days'} × {quantity} {Number(quantity) === 1 ? 'unit' : 'units'}</span>
            <strong>{price(estimate.totalPrice)}</strong>
          </>
        )}
      </div>
      <small>This estimate does not check availability or reserve equipment.</small>
    </>
  )
}

export default function RentalRequest() {
  const { id } = useParams()
  const [result, setResult] = useState(null)

  useEffect(() => {
    const controller = new AbortController()
    const options = { signal: controller.signal }
    Promise.all([api(`/listings/${encodeURIComponent(id)}`, options), api('/meta', options)])
      .then(([{ data }, { timezone }]) => {
        setResult(data.status === 'active'
          ? { id, listing: data, timezone }
          : { id, error: 'This listing is no longer active.' })
      })
      .catch(error => {
        if (controller.signal.aborted) return
        setResult({ id, error: error.status === 404
          ? 'Listing not found.'
          : 'Could not load this listing. Please refresh to try again.' })
      })
    return () => controller.abort()
  }, [id])

  return (
    <main className="rental-page">
      <Link to="/">← CampusShare</Link>
      {result?.id !== id ? <p role="status">Loading listing…</p>
        : result.error ? <p role="alert">{result.error}</p>
        : <RentalEstimate key={id} listing={result.listing} timezone={result.timezone} />}
    </main>
  )
}
