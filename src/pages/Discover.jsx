import { useEffect, useState } from 'react'

import { getListings } from '../api/listings.js'
import { getCategories } from '../api/categories.js'
import { useUser } from '../context/UserContext.jsx'
import ListingCard from '../components/ListingCard.jsx'
import './Discover.css'

const PAGE_LIMIT = 20

const INITIAL_FILTERS = {
  search: '',
  categoryId: '',
  providerId: '',
  minPrice: '',
  maxPrice: '',
  available: '',
  condition: '',
  maxRentalDays: '',
  sort: 'createdAt-desc',
}

export default function Discover() {
  const { users } = useUser()

  const [listings, setListings] = useState([])
  const [categories, setCategories] = useState([])
  const [pagination, setPagination] = useState(null)

  const [page, setPage] = useState(1)
  const [filters, setFilters] = useState(INITIAL_FILTERS)
  const [appliedFilters, setAppliedFilters] = useState({
    sort: 'createdAt',
    order: 'desc',
  })

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [retry, setRetry] = useState(0)

  // Retrieve categories.
  useEffect(() => {
    const controller = new AbortController()

    getCategories(controller.signal)
      .then(response => {
        setCategories(response.data ?? [])
      })
      .catch(err => {
        if (!controller.signal.aborted) {
          setError(err.message || 'Failed to load categories.')
        }
      })

    return () => controller.abort()
  }, [retry])

  // Retrieve listings whenever the page or applied filters change.
  useEffect(() => {
    const controller = new AbortController()

    async function loadListings() {
      setLoading(true)
      setError('')

      try {
        const response = await getListings(
          {
            ...appliedFilters,
            page,
            limit: PAGE_LIMIT,
          },
          controller.signal
        )

        setListings(response.data ?? [])
        setPagination(response.pagination ?? null)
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

    loadListings()

    return () => controller.abort()
  }, [page, appliedFilters, retry])

  function handleFilterChange(event) {
    const { name, value } = event.target

    setFilters(current => ({
      ...current,
      [name]: value,
    }))
  }

  function handleSubmit(event) {
    event.preventDefault()

    const nextFilters = {}

    if (filters.search.trim()) {
      nextFilters.search = filters.search.trim()
    }

    if (filters.categoryId) {
      nextFilters.categoryId = filters.categoryId
    }

    if (filters.providerId) {
      nextFilters.providerId = filters.providerId
    }

    if (filters.minPrice !== '') {
      nextFilters.minPrice = Number(filters.minPrice)
    }

    if (filters.maxPrice !== '') {
      nextFilters.maxPrice = Number(filters.maxPrice)
    }

    if (filters.available !== '') {
      nextFilters.available = filters.available
    }

    if (filters.condition) {
      nextFilters.condition = filters.condition
    }

    if (filters.maxRentalDays !== '') {
      nextFilters.maxRentalDays = Number(filters.maxRentalDays)
    }

    const [sort, order] = filters.sort.split('-')

    nextFilters.sort = sort
    nextFilters.order = order

    setPage(1)
    setAppliedFilters(nextFilters)
  }

  function handleReset() {
    setFilters(INITIAL_FILTERS)
    setAppliedFilters({
        sort: 'createdAt',
        order: 'desc',
    })
    setPage(1)
  }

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

  return (
    <main className="discover-page">
      <h1>Discover</h1>
      <p>Browse equipment and services available on campus.</p>

      <form className="discover-filters" onSubmit={handleSubmit}>
        <div className="filter-field">
          <label htmlFor="search">Search listings</label>
          <input
            id="search"
            name="search"
            type="search"
            placeholder="Search titles and descriptions..."
            value={filters.search}
            onChange={handleFilterChange}
          />
        </div>

        <div className="filter-field">
          <label htmlFor="categoryId">Category</label>
          <select
            id="categoryId"
            name="categoryId"
            value={filters.categoryId}
            onChange={handleFilterChange}
          >
            <option value="">All categories</option>
            {categories.map(category => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>
        </div>

        <div className="filter-field">
            <label htmlFor="providerId">Provider</label>
            <select
                id="providerId"
                name="providerId"
                value={filters.providerId}
                onChange={handleFilterChange}
            >
                <option value="">All providers</option>
                {users
                .filter(user => user.roles?.includes('provider'))
                .map(provider => (
                    <option key={provider.id} value={provider.id}>
                    {provider.name}
                    </option>
                ))}
            </select>
        </div>

        <div className="filter-field">
          <label htmlFor="minPrice">Minimum price</label>
          <input
            id="minPrice"
            name="minPrice"
            type="number"
            min="0"
            placeholder="No minimum"
            value={filters.minPrice}
            onChange={handleFilterChange}
          />
        </div>

        <div className="filter-field">
          <label htmlFor="maxPrice">Maximum price</label>
          <input
            id="maxPrice"
            name="maxPrice"
            type="number"
            min="0"
            placeholder="No maximum"
            value={filters.maxPrice}
            onChange={handleFilterChange}
          />
        </div>

        <div className="filter-field">
          <label htmlFor="available">Availability</label>
          <select
            id="available"
            name="available"
            value={filters.available}
            onChange={handleFilterChange}
          >
            <option value="">All listings</option>
            <option value="true">Available only</option>
            <option value="false">Unavailable only</option>
          </select>
        </div>

        <div className="filter-field">
            <label htmlFor="condition">Condition</label>
            <select
                id="condition"
                name="condition"
                value={filters.condition}
                onChange={handleFilterChange}
            >
                <option value="">All conditions</option>
                <option value="new">New</option>
                <option value="excellent">Excellent</option>
                <option value="good">Good</option>
                <option value="fair">Fair</option>
                <option value="poor">Poor</option>
            </select>
        </div>

        <div className="filter-field">
            <label htmlFor="maxRentalDays">Minimum rental duration (days)</label>
            <input
                id="maxRentalDays"
                name="maxRentalDays"
                type="number"
                min="1"
                placeholder="Any duration"
                value={filters.maxRentalDays}
                onChange={handleFilterChange}
            />
        </div>

        <div className="filter-field">
            <label htmlFor="sort">Sort by</label>
            <select
                id="sort"
                name="sort"
                value={filters.sort}
                onChange={handleFilterChange}
            >
                <optgroup label="Price">
                    <option value="price-asc">Lowest price first</option>
                    <option value="price-desc">Highest price first</option>
                </optgroup>

                <optgroup label="Title">
                    <option value="title-asc">Title: A–Z</option>
                    <option value="title-desc">Title: Z–A</option>
                </optgroup>

                <optgroup label="Date added">
                    <option value="createdAt-desc">Newest first</option>
                    <option value="createdAt-asc">Oldest first</option>
                </optgroup>

                <optgroup label="Last updated">
                    <option value="updatedAt-desc">Recently updated</option>
                    <option value="updatedAt-asc">Least recently updated</option>
                </optgroup>
            </select>
        </div>

        <div className="filter-actions">
          <button type="submit">Apply filters</button>
          <button type="button" onClick={handleReset}>
            Reset filters
          </button>
        </div>
      </form>

      {error && (
        <div role="alert" className="discover-error">
          <p>{error}</p>
          <button
            type="button"
            className="retry-button"
            onClick={() => setRetry(current => current + 1)}
          >
            Try again
          </button>
        </div>
      )}

      {loading ? (
        <p role="status">Loading listings...</p>
      ) : (
        <>
          <p className="listing-count">
            Showing {listings.length} of {pagination?.totalItems ?? listings.length} listings
          </p>

          <section className="listing-grid" aria-label="Available listings">
            {listings.length === 0 ? (
              <p>No listings found. Try changing your filters.</p>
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
        </>
      )}
    </main>
  )
}