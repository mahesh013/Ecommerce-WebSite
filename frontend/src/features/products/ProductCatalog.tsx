import { useMemo, useState } from 'react'
import type { Product } from '../../types/shop'
import type { Collection } from '../../services/api'
import { ProductCard } from '../../components/ProductCard/ProductCard'
import { ProductDetails } from './ProductDetails/ProductDetails'
import './ProductCatalog.css'

import { AppButton, AppInput, AppSelect } from '../../components/ui'

type Props = {
  products: Product[]
  query: string
  onAdd: (product: Product) => void
  collections?: Collection[]
}

export function ProductCatalog({ products, query, onAdd, collections = [] }: Props) {
  const [category, setCategory] = useState('All sarees')
  const [color, setColor] = useState('All colours')
  const [availability, setAvailability] = useState(false)
  const [sort, setSort] = useState('Featured')
  const [maxPrice, setMaxPrice] = useState('')
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null)
  const [collectionId, setCollectionId] = useState<number | null>(null)

  const categories = [
    'All sarees',
    ...Array.from(new Set(products.map((product) => product.category))),
  ]
  const colors = Array.from(
    new Set(products.map((product) => product.color).filter(Boolean)),
  ) as string[]

  const visibleProducts = useMemo(() => {
    const filtered = products.filter((product) => {
      const matchesCategory = category === 'All sarees' || product.category === category
      const searchText = [
        product.name,
        product.category,
        product.color,
        product.motif,
        product.border,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()
      const matchesSearch = searchText.includes(query.trim().toLowerCase())
      const matchesColor = color === 'All colours' || product.color === color
      const matchesAvailability = !availability || product.stock > 0
      const matchesPrice = !maxPrice || product.price <= Number(maxPrice)
      const activeCollection = collections.find((item) => item.id === collectionId)
      const matchesCollection =
        !activeCollection ||
        activeCollection.products.some((item) => item.id === product.id)
      return (
        matchesCategory &&
        matchesSearch &&
        matchesColor &&
        matchesAvailability &&
        matchesPrice &&
        matchesCollection
      )
    })

    if (sort === 'Price: low to high') filtered.sort((a, b) => a.price - b.price)
    if (sort === 'Price: high to low') filtered.sort((a, b) => b.price - a.price)
    if (sort === 'Name') filtered.sort((a, b) => a.name.localeCompare(b.name))
    return filtered
  }, [
    products,
    collections,
    collectionId,
    category,
    color,
    availability,
    maxPrice,
    query,
    sort,
  ])

  return (
    <section className="shop-section" id="shop">
      <div className="collection-intro">
        <span className="collection-kicker">THE VAYRA COLLECTION</span>
        <h2>
          Yeola Paithani, <em>for generations.</em>
        </h2>
        <p>Explore the colours, motifs and borders of a timeless Maharashtrian weave.</p>
      </div>

      <div className="category-tabs" aria-label="Filter sarees by collection">
        {categories.map((item) => (
          <AppButton
            key={item}
            className={category === item ? 'category-tab selected' : 'category-tab'}
            onClick={() => setCategory(item)}
          >
            {item}
          </AppButton>
        ))}
      </div>
      {collections.length > 0 && (
        <div className="category-tabs" aria-label="Browse curated collections">
          <AppButton
            className={collectionId === null ? 'category-tab selected' : 'category-tab'}
            onClick={() => setCollectionId(null)}
          >
            All curated collections
          </AppButton>
          {collections.map((item) => (
            <AppButton
              key={item.id}
              className={
                collectionId === item.id ? 'category-tab selected' : 'category-tab'
              }
              onClick={() => setCollectionId(item.id)}
            >
              {item.name}
            </AppButton>
          ))}
        </div>
      )}

      <div className="filter-bar">
        <span className="result-count">{visibleProducts.length} sarees</span>
        <label>
          Colour
          <AppSelect value={color} onChange={(event) => setColor(event.target.value)}>
            <option>All colours</option>
            {colors.map((item) => (
              <option key={item}>{item}</option>
            ))}
          </AppSelect>
        </label>
        <label className="price-filter">
          Max price
          <span>₹</span>
          <AppInput
            type="number"
            min="0"
            value={maxPrice}
            onChange={(event) => setMaxPrice(event.target.value)}
            placeholder="Any"
            aria-label="Maximum price in rupees"
          />
        </label>
        <label className="availability-filter">
          <AppInput
            type="checkbox"
            checked={availability}
            onChange={(event) => setAvailability(event.target.checked)}
          />
          In stock
        </label>
        <label className="sort-filter">
          Sort
          <AppSelect value={sort} onChange={(event) => setSort(event.target.value)}>
            <option>Featured</option>
            <option>Price: low to high</option>
            <option>Price: high to low</option>
            <option>Name</option>
          </AppSelect>
        </label>
      </div>

      <div className="product-grid">
        {visibleProducts.map((product) => (
          <ProductCard
            key={product.id}
            product={product}
            onAdd={onAdd}
            onView={setSelectedProduct}
          />
        ))}
      </div>

      {visibleProducts.length === 0 && (
        <div className="empty-products">
          No sarees match these filters. Try a different search.
        </div>
      )}

      <ProductDetails
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
        onAdd={(product) => {
          onAdd(product)
          setSelectedProduct(null)
        }}
      />
    </section>
  )
}
