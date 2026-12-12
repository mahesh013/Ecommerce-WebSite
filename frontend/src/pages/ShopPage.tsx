import type { Product } from '../types/shop'
import { ProductCatalog } from '../features/products/ProductCatalog'
import './ShopPage.css'

type Props = {
  products: Product[]
  query: string
  onAdd: (product: Product) => void
}

export function ShopPage({ products, query, onAdd }: Props) {
  return (
    <>
      <section className="fashion-hero">
        <img
          src="https://images.unsplash.com/photo-1742800786544-e935375035e3?auto=format&fit=crop&w=1800&q=90"
          alt="Model wearing a printed Indian kurta set"
        />
        <div className="fashion-hero-shade" />
        <div className="fashion-hero-copy">
          <span>NEW SEASON · AANGAN</span>
          <h1>
            Everyday style.
            <br />A little more <em>desi.</em>
          </h1>
          <a href="#shop">
            Shop the collection <span>→</span>
          </a>
        </div>
      </section>
      <ProductCatalog products={products} query={query} onAdd={onAdd} />
    </>
  )
}
