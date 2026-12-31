import './ListingCard.css'

export default function ListingCard({ listing, categoryName, provider }) {
  const providerInitial = provider?.name?.charAt(0).toUpperCase() ?? '?'

  return (
    <article className="listing-card">
      {listing.images?.[0] ? (
        <img
          src={listing.images[0]}
          alt={listing.title}
          className="listing-image"
          onError={e => {
            e.currentTarget.style.display = 'none'
          }}
        />
      ) : (
        <div className="listing-image-placeholder">
          No image available
        </div>
      )}

      <div className="listing-content">
        <span className="listing-category">{categoryName}</span>

        <h2>{listing.title}</h2>

        <p className="listing-description">{listing.description}</p>

        <p className="listing-price">
          {Number(listing.price) === 0
            ? 'Free'
            : `${listing.price} AZN/${listing.pricingUnit}`}
        </p>

        <div className="listing-details">
          <p>
            <strong>Condition:</strong>{' '}
            {listing.attributes?.condition ?? 'Not specified'}
          </p>

          <p>
            <strong>Maximum rental period:</strong>{' '}
            {listing.attributes?.maxRentalDays ?? 'Not specified'} days
          </p>

          <p>
            <strong>Collection:</strong>{' '}
            {listing.attributes?.collectionLocation ?? 'Not specified'}
          </p>

          <p>
            <strong>Available quantity:</strong>{' '}
            {listing.availableQuantity ?? 0}
          </p>
        </div>

        <span className={`listing-status ${
          listing.requestable ? 'available' : 'unavailable'
        }`}>
          {listing.requestable ? 'Available' : 'Unavailable'}
        </span>

        <div className="listing-provider">
          {provider?.avatarUrl ? (
            <img
              src={provider.avatarUrl}
              alt=""
              className="provider-avatar"
            />
          ) : (
            <div className="provider-avatar-placeholder">
              {providerInitial}
            </div>
          )}

          <div className="listing-provider-name">
            <span>Provided by </span>
            <strong>{provider?.name ?? 'Unknown provider'}</strong>
          </div>
        </div>
      </div>
    </article>
  )
}