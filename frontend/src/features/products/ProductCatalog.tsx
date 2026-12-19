import { useEffect, useMemo, useState } from 'react'
import type { Product } from '../../types/shop'
import type { Collection } from '../../services/api'
import { AppButton, AppInput, AppSelect } from '../../components/ui'
import { ProductCard } from '../../components/ProductCard/ProductCard'
import { ProductDetails } from './ProductDetails/ProductDetails'
import './ProductCatalog.css'

type Props = {
  products: Product[]
  query: string
  onClearSearch: () => void
  onAdd: (product: Product) => void
  collections?: Collection[]
}

const ALL_CATEGORIES = 'All sarees'
const ALL_COLOURS = 'All colours'
const FAVORITES_KEY = 'vayra-saved-products-v1'
const CATEGORY_DESCRIPTIONS: Record<string, string> = {
  'Peacock Motif': 'Signature mayur details inspired by the colours of the Deccan.',
  'Traditional Paithani': 'Classic motifs and timeless colour pairings for celebrations.',
  'Muniya Border': 'Delicate parrot borders that honour Paithani weaving heritage.',
  'Wedding & Festive': 'Rich statement drapes for weddings and joyful occasions.',
  'Premium Paithani': 'A considered edit of statement pieces for your heirloom wardrobe.',
}

function normalizeSearchText(value: string) {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
}

function readFavoriteIds(): number[] {
  try {
    const saved = localStorage.getItem(FAVORITES_KEY)
    return saved ? (JSON.parse(saved) as number[]) : []
  } catch {
    return []
  }
}

export function ProductCatalog({
  products,
  query,
  onClearSearch,
  onAdd,
  collections = [],
}: Props) {
  const [category, setCategory] = useState(ALL_CATEGORIES)
  const [color, setColor] = useState(ALL_COLOURS)
  const [availability, setAvailability] = useState(false)
  const [favoritesOnly, setFavoritesOnly] = useState(false)
  const [sort, setSort] = useState('Featured')
  const [maxPrice, setMaxPrice] = useState('')
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null)
  const [collectionId, setCollectionId] = useState<number | null>(null)
  const [favoriteIds, setFavoriteIds] = useState<number[]>(readFavoriteIds)

  useEffect(() => {
    try {
      localStorage.setItem(FAVORITES_KEY, JSON.stringify(favoriteIds))
    } catch {
      // Saved items still work for the current visit if browser storage is unavailable.
    }
  }, [favoriteIds])

  useEffect(() => {
    if (query.trim()) {
      setCategory(ALL_CATEGORIES)
      setCollectionId(null)
    }
  }, [query])

  const categories = useMemo(() => {
    return Array.from(
      new Set(products.map((product) => product.category).filter(Boolean)),
    ).map((name) => {
      const categoryProducts = products.filter((product) => product.category === name)
      return {
        name,
        count: categoryProducts.length,
        image: categoryProducts[0]?.image ?? '',
        description:
          CATEGORY_DESCRIPTIONS[name] ??
          `Explore ${name.toLowerCase()} sarees from the RĀJVI collection.`,
      }
    })
  }, [products])

  const colors = Array.from(
    new Set(products.map((product) => product.color).filter(Boolean)),
  ) as string[]

  const visibleProducts = useMemo(() => {
    const activeCollection = collections.find((item) => item.id === collectionId)
    const filtered = products.filter((product) => {
      const matchesCategory = category === ALL_CATEGORIES || product.category === category
      const searchableText = normalizeSearchText([
        'saree sarees paithani',
        product.name,
        product.productCode,
        product.category,
        product.color,
        product.motif,
        product.border,
        product.fabric,
        product.origin,
        product.description,
      ]
        .filter(Boolean)
        .join(' '))
      const searchTerms = normalizeSearchText(query).split(/\s+/).filter(Boolean)
      const matchesQuery = searchTerms.every((term) => searchableText.includes(term))
      const matchesColor = color === ALL_COLOURS || product.color === color
      const matchesAvailability = !availability || product.stock > 0
      const matchesPrice = !maxPrice || product.price <= Number(maxPrice)
      const matchesCollection =
        !activeCollection ||
        activeCollection.products.some((item) => item.id === product.id)
      const matchesFavorites = !favoritesOnly || favoriteIds.includes(product.id)
      return (
        matchesCategory &&
        matchesQuery &&
        matchesColor &&
        matchesAvailability &&
        matchesPrice &&
        matchesCollection &&
        matchesFavorites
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
    favoritesOnly,
    favoriteIds,
    maxPrice,
    query,
    sort,
  ])

  function selectCategory(nextCategory: string) {
    setCategory(nextCategory)
    setCollectionId(null)
    document
      .getElementById('product-grid')
      ?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  function toggleFavorite(product: Product) {
    setFavoriteIds((current) =>
      current.includes(product.id)
        ? current.filter((id) => id !== product.id)
        : [...current, product.id],
    )
  }

  function clearFilters() {
    setCategory(ALL_CATEGORIES)
    setColor(ALL_COLOURS)
    setAvailability(false)
    setFavoritesOnly(false)
    setMaxPrice('')
    setCollectionId(null)
    setSort('Featured')
    onClearSearch()
  }

  const hasFilters =
    category !== ALL_CATEGORIES ||
    color !== ALL_COLOURS ||
    availability ||
    favoritesOnly ||
    Boolean(maxPrice) ||
    collectionId !== null

  return (
    <section className="shop-section" id="shop">
      <div className="catalog-heading" id="categories">
        <div>
          <span className="collection-kicker">FIND YOUR FAVOURITE</span>
          <h2>Shop by category</h2>
          <p>Explore signature motifs, colours and edits.</p>
        </div>
        <AppButton
          className="all-categories-link"
          onClick={() => selectCategory(ALL_CATEGORIES)}
        >
          View all sarees <span aria-hidden="true">→</span>
        </AppButton>
      </div>

      <div className="category-grid" aria-label="Shop Paithani categories">
        <AppButton
          className={`category-card category-card-all${category === ALL_CATEGORIES ? ' active' : ''}`}
          onClick={() => selectCategory(ALL_CATEGORIES)}
        >
          {products[0]?.image && <img src={products[0].image} alt="" loading="lazy" />}
          <span className="category-card-shade" />
          <span className="category-card-copy">
            <strong>All sarees</strong>
            <small>{products.length} designs</small>
          </span>
          <span className="category-card-arrow" aria-hidden="true">
            ↗
          </span>
        </AppButton>
        {categories.map((item) => (
          <AppButton
            key={item.name}
            className={`category-card${category === item.name ? ' active' : ''}`}
            onClick={() => selectCategory(item.name)}
          >
            {item.image && <img src={item.image} alt="" loading="lazy" />}
            <span className="category-card-shade" />
            <span className="category-card-copy">
              <strong>{item.name}</strong>
              <small>
                {item.count} {item.count === 1 ? 'design' : 'designs'}
              </small>
              <span className="category-card-description">{item.description}</span>
            </span>
            <span className="category-card-arrow" aria-hidden="true">
              ↗
            </span>
          </AppButton>
        ))}
      </div>

      {collections.length > 0 && (
        <div className="curated-row">
          <span>CURATED EDITS</span>
          <div className="curated-chips" aria-label="Browse curated collections">
            <AppButton
              className={collectionId === null ? 'curated-chip selected' : 'curated-chip'}
              onClick={() => setCollectionId(null)}
            >
              All edits
            </AppButton>
            {collections.map((item) => (
              <AppButton
                key={item.id}
                className={
                  collectionId === item.id ? 'curated-chip selected' : 'curated-chip'
                }
                onClick={() => {
                  setCollectionId(item.id)
                  document
                    .getElementById('product-grid')
                    ?.scrollIntoView({ behavior: 'smooth' })
                }}
              >
                {item.name}
              </AppButton>
            ))}
          </div>
        </div>
      )}

      <div className="products-heading">
        <div>
          <span className="collection-kicker">THE RĀJVI SELECTION</span>
          <h2>{category === ALL_CATEGORIES ? 'All Paithani sarees' : category}</h2>
        </div>
        <span className="products-heading-note">
          Thoughtfully chosen. Easy to explore.
        </span>
      </div>

      <div className="filter-bar">
        <span className="result-count">
          <strong>{visibleProducts.length}</strong>{' '}
          {visibleProducts.length === 1 ? 'saree' : 'sarees'}
          {query.trim() && <span> matching “{query.trim()}”</span>}
        </span>
        <label className="mobile-category-filter">
          Category
          <AppSelect
            value={category}
            onChange={(event) => selectCategory(event.target.value)}
          >
            <option>{ALL_CATEGORIES}</option>
            {categories.map((item) => (
              <option key={item.name}>{item.name}</option>
            ))}
          </AppSelect>
        </label>
        <label>
          Colour
          <AppSelect value={color} onChange={(event) => setColor(event.target.value)}>
            <option>{ALL_COLOURS}</option>
            {colors.map((item) => (
              <option key={item}>{item}</option>
            ))}
          </AppSelect>
        </label>
        <label className="price-filter">
          Max price
          <span aria-hidden="true">₹</span>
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
        <AppButton
          className={favoritesOnly ? 'saved-filter selected' : 'saved-filter'}
          aria-pressed={favoritesOnly}
          onClick={() => setFavoritesOnly((current) => !current)}
        >
          ♡ Saved <span>{favoriteIds.length}</span>
        </AppButton>
        <label className="sort-filter">
          Sort
          <AppSelect value={sort} onChange={(event) => setSort(event.target.value)}>
            <option>Featured</option>
            <option>Price: low to high</option>
            <option>Price: high to low</option>
            <option>Name</option>
          </AppSelect>
        </label>
        {hasFilters && (
          <AppButton className="clear-filters" onClick={clearFilters}>
            Clear filters
          </AppButton>
        )}
      </div>

      <div className="product-grid" id="product-grid">
        {visibleProducts.map((product) => (
          <ProductCard
            key={product.id}
            product={product}
            onAdd={onAdd}
            onView={setSelectedProduct}
            isFavorite={favoriteIds.includes(product.id)}
            onToggleFavorite={toggleFavorite}
          />
        ))}
      </div>

      {visibleProducts.length === 0 && (
        <div className="empty-products">
          <span aria-hidden="true">⌕</span>
          <h3>No styles found</h3>
          <p>
            Try a different category or clear some filters to see more of the collection.
          </p>
          <AppButton className="reset-filters-button" onClick={clearFilters}>
            Show all sarees
          </AppButton>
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
