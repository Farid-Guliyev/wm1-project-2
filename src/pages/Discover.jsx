import { useEffect, useState } from 'react'

import { getListings } from '../api/listings.js'
import { getCategories } from '../api/categories.js'
import { useUser } from '../context/UserContext.jsx'
import ListingCard from '../components/ListingCard.jsx'
import './Discover.css'

const PAGE_LIMIT = 20

export default function Discover() {
  const { users } = useUser()

  const [listings, setListings] = useState([])
  const [categories, setCategories] = useState([])
  const [pagination, setPagination] = useState(null)

  const [page, setPage] = useState(1)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [retry, setRetry] = useState(0)

  useEffect(() => {
    const controller = new AbortController()

    async function loadData() {
      setLoading(true)
      setError('')

      try {
        const [listingResponse, categoryResponse] = await Promise.all([
          getListings({
            page,
            limit: PAGE_LIMIT,
          }, controller.signal),

          getCategories(controller.signal),
        ])

        setListings(listingResponse.data ?? [])
        setPagination(listingResponse.pagination ?? null)
        setCategories(categoryResponse.data ?? [])
      } catch (err) {
        if (!controller.signal.aborted) {
          setError(err.message || 'Failed to load listings.')
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false)
        }
      }
    }

    loadData()

    return () => controller.abort()
  }, [page, retry])

  function getCategoryName(categoryId) {
    return categories.find(category => category.id === categoryId)?.name
      ?? 'Uncategorized'
  }

  function getProvider(providerId) {
    return users.find(user => user.id === providerId) ?? null
  }

  function changePage(newPage) {
    setPage(newPage)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  if (loading) {
    return (
      <main className="discover-page">
        <h1>Discover</h1>
        <p role="status">Loading listings...</p>
      </main>
    )
  }

  if (error) {
    return (
      <main className="discover-page">
        <h1>Discover</h1>
        <p role="alert">{error}</p>

        <button onClick={() => setRetry(current => current + 1)}>
          Try again
        </button>
      </main>
    )
  }

  return (
    <main className="discover-page">
      <h1>Discover</h1>

      <p>Browse equipment and services available on campus.</p>

      <p className="listing-count">
        Showing {listings.length} of {pagination?.totalItems ?? listings.length} listings
      </p>

      <section className="listing-grid" aria-label="Available listings">
        {listings.length === 0 ? (
          <p>No listings found.</p>
        ) : (
          listings.map(listing => (
            <ListingCard
              key={listing.id}
              listing={listing}
              categoryName={getCategoryName(listing.categoryId)}
              provider={getProvider(listing.providerId)}
            />
          ))
        )}
      </section>

      {pagination && pagination.totalPages > 1 && (
        <nav className="listing-pagination" aria-label="Listing pages">
          <button
            disabled={!pagination.hasPreviousPage}
            onClick={() => changePage(page - 1)}
          >
            Previous
          </button>

          <span>
            Page {pagination.page} of {pagination.totalPages}
          </span>

          <button
            disabled={!pagination.hasNextPage}
            onClick={() => changePage(page + 1)}
          >
            Next
          </button>
        </nav>
      )}
    </main>
  )
}