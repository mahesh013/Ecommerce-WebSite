import type { Product } from '../types/shop'
import { ProductCatalog } from '../features/products/ProductCatalog'
import type { Collection } from '../services/api'
import './ShopPage.css'

type Props = {
  products: Product[]
  query: string
  onAdd: (product: Product) => void
  collections?: Collection[]
}

export function ShopPage({ products, query, onAdd, collections = [] }: Props) {
  return (
    <>
      <section className="vayra-hero">
        <img
          src="https://onlypaithani.com/cdn/shop/files/MPMYWAB0044_6db87474-917b-41c5-867a-e32a19825db3.jpg?v=1755407063&width=1500"
          alt="A Paithani saree displayed in a yellow and rose colour palette"
        />
        <div className="vayra-hero-shade" />
        <div className="vayra-hero-copy">
          <span className="vayra-eyebrow">VAYRA · THE ART OF INDIAN HERITAGE</span>
          <h1>
            Discover the Royal Heritage of <em>Yeola Paithani</em>
          </h1>
          <p>A celebration of colour, motif and timeless Maharashtrian elegance.</p>
          <a href="#shop">
            Explore the collection <span>→</span>
          </a>
        </div>
        <span className="hero-caption">PAITHANI · A LIVING TEXTILE HERITAGE</span>
      </section>

      <ProductCatalog
        products={products}
        query={query}
        onAdd={onAdd}
        collections={collections}
      />

      <section className="heritage-note" id="heritage">
        <span className="heritage-rule" />
        <div>
          <span className="vayra-eyebrow">THE HERITAGE OF YEOLA</span>
          <h2>
            Woven with <em>meaning.</em>
          </h2>
          <p>
            Paithani is celebrated for its vivid palette, intricate motifs and distinctive
            borders. VAYRA honours that heritage while sharing clear, product-specific
            details about fabric, origin and craft only when verified.
          </p>
        </div>
        <span className="heritage-rule" />
      </section>
    </>
  )
}
