import { useMemo, useState } from 'react'
import type { Product } from '../../types/shop'
import { ProductCard } from '../../components/ProductCard/ProductCard'
import './ProductCatalog.css'
type Props = { products: Product[]; onAdd: (product: Product) => void }
export function ProductCatalog({ products, onAdd }: Props) {
  const [category, setCategory] = useState('All products'),
    [query, setQuery] = useState('')
  const categories = [
    'All products',
    ...Array.from(new Set(products.map((p) => p.category))),
  ]
  const visible = useMemo(
    () =>
      products.filter(
        (p) =>
          (category === 'All products' || p.category === category) &&
          `${p.name} ${p.category}`.toLowerCase().includes(query.toLowerCase()),
      ),
    [products, category, query],
  )
  return (
    <section className="shop-section" id="shop">
      <div className="section-heading">
        <div>
          <span className="eyebrow">
            <i /> THE GOOD STUFF
          </span>
          <h2>
            Made to be <em>lived in.</em>
          </h2>
          <p>Useful, lovely things that earn their place in your everyday.</p>
        </div>
        <label className="catalog-search">
          ⌕{' '}
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search the shop"
            aria-label="Search products"
          />
        </label>
      </div>
      <div className="shop-toolbar">
        <div className="category-tabs">
          {categories.map((c) => (
            <button
              key={c}
              className={category === c ? 'category-tab selected' : 'category-tab'}
              onClick={() => setCategory(c)}
            >
              {c}
            </button>
          ))}
        </div>
        <span className="result-count">{visible.length} lovely things</span>
      </div>
      <div className="product-grid">
        {visible.map((p) => (
          <ProductCard key={p.id} product={p} onAdd={onAdd} />
        ))}
      </div>
      {!visible.length && (
        <div className="empty-products">
          Nothing here just yet. Try another search or category.
        </div>
      )}
    </section>
  )
}
