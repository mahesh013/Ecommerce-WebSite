import type { Product } from '../types/shop'
import { ProductCatalog } from '../features/products/ProductCatalog'
import type { Collection } from '../services/api'
import type { Offer } from '../services/api'
import './ShopPage.css'

type Props = {
  products: Product[]
  query: string
  onClearSearch: () => void
  onAdd: (product: Product) => void
  collections?: Collection[]
  offers?: Offer[]
}

export function ShopPage({
  products,
  query,
  onClearSearch,
  onAdd,
  collections = [],
  offers = [],
}: Props) {
  return (
    <>
      <section className="vayra-hero">
        <img
          src="https://onlypaithani.com/cdn/shop/files/MPMYWAB0044_6db87474-917b-41c5-867a-e32a19825db3.jpg?v=1755407063&width=1500"
          alt="A Paithani saree displayed in a yellow and rose colour palette"
        />
        <div className="vayra-hero-shade" />
        <div className="vayra-hero-copy">
          <span className="vayra-eyebrow">RĀJVI · YEOLA, INDIA</span>
          <h1>
            A little tradition.
            <br />
            <em>A lot of you.</em>
          </h1>
          <p>Paithani · Silk Sarees · Ethnic Elegance</p>
          <a href="#categories">
            Shop the collection <span>→</span>
          </a>
        </div>
        <span className="hero-caption">WOVEN IN TRADITION, DESIGNED FOR THE WORLD</span>
      </section>

      {offers.filter((offer) => offer.is_active).length > 0 && (
        <section className="store-offer-strip" aria-label="Current offers">
          {offers
            .filter((offer) => offer.is_active)
            .map((offer) => (
              <span key={offer.id}>
                <strong>{offer.title}</strong>
                <span>
                  {offer.description ||
                    `${offer.discountType === 'percentage' ? `${offer.value}% off` : `INR ${offer.value} off`} on selected collections`}
                </span>
              </span>
            ))}
        </section>
      )}

      <ProductCatalog
        products={products}
        query={query}
        onClearSearch={onClearSearch}
        onAdd={onAdd}
        collections={collections}
      />
    </>
  )
}
