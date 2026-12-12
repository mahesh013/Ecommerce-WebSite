import { useMemo, useState } from 'react'
import type { Product } from '../../types/shop'
import { ProductCard } from '../../components/ProductCard/ProductCard'
import './ProductCatalog.css'

type Props = {
  products: Product[]
  query: string
  onAdd: (product: Product) => void
}

export function ProductCatalog({ products, query, onAdd }: Props) {
  const [category, setCategory] = useState('All clothing')
  const categories = [
    'All clothing',
    ...Array.from(new Set(products.map((product) => product.category))),
  ]
  const visibleProducts = useMemo(
    () =>
      products.filter((product) => {
        const matchesCategory =
          category === 'All clothing' || product.category === category
        const matchesSearch = `${product.name} ${product.category}`
          .toLowerCase()
          .includes(query.toLowerCase().trim())
        return matchesCategory && matchesSearch
      }),
    [products, category, query],
  )

  return (
    <section className="shop-section" id="shop">
      <div className="shop-heading">
        <div>
          <span className="shop-kicker">THE AANGAN EDIT</span>
          <h2>Shop all clothing</h2>
        </div>
        <span className="result-count">{visibleProducts.length} styles</span>
      </div>

      <div className="category-tabs" aria-label="Filter by category">
        {categories.map((item) => (
          <button
            key={item}
            className={category === item ? 'category-tab selected' : 'category-tab'}
            onClick={() => setCategory(item)}
          >
            {item}
          </button>
        ))}
      </div>

      <div className="product-grid">
        {visibleProducts.map((product) => (
          <ProductCard key={product.id} product={product} onAdd={onAdd} />
        ))}
      </div>

      {visibleProducts.length === 0 && (
        <div className="empty-products">
          No styles found. Try another search or category.
        </div>
      )}
    </section>
  )
}
