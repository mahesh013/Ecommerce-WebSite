import './SiteHeader.css'

import { AppButton, AppInput } from '../ui'

import type { Product } from '../../types/shop'

type Props = {
  count: number
  query: string
  products: Product[]
  onSearch: (query: string) => void
  onNavigate: (path: string) => void
  onOpenAccount: () => void
  onOpenCart: () => void
}

export function SiteHeader({
  count,
  query,
  products,
  onSearch,
  onNavigate,
  onOpenAccount,
  onOpenCart,
}: Props) {
  const searchTerms = query.trim().toLocaleLowerCase().split(/\s+/).filter(Boolean)
  const suggestions = searchTerms.length
    ? products
        .filter((product) => {
          const searchable = [
            product.name,
            product.productCode,
            product.category,
            product.color,
            product.motif,
            product.border,
            product.fabric,
            product.origin,
          ]
            .filter(Boolean)
            .join(' ')
            .toLocaleLowerCase()
          return searchTerms.every((term) => searchable.includes(term))
        })
        .slice(0, 5)
    : []
  return (
    <header className="site-header">
      <a
        className="wordmark"
        href="/"
        onClick={(event) => {
          event.preventDefault()
          onNavigate('/')
        }}
      >
        RĀJVI
        <small>THE ART OF INDIAN HERITAGE</small>
      </a>

      <nav className="header-nav" aria-label="Main navigation">
        <a href="#categories">Categories</a>
        <a href="#shop">Shop all</a>
      </nav>

      <div className="search-area">
        <label className="header-search">
          <span aria-hidden="true">⌕</span>
          <AppInput
            type="search"
            value={query}
            onChange={(event) => onSearch(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'Enter') {
                event.preventDefault()
                document
                  .getElementById('product-grid')
                  ?.scrollIntoView({ behavior: 'smooth', block: 'start' })
              }
            }}
            placeholder="Search sarees, colours and motifs"
            aria-label="Search sarees, colours and motifs"
            aria-autocomplete="list"
            aria-expanded={suggestions.length > 0}
          />
        </label>
        {suggestions.length > 0 && (
          <div className="search-suggestions" role="listbox" aria-label="Product suggestions">
            {suggestions.map((product) => (
              <button
                key={product.id}
                type="button"
                role="option"
                aria-selected="false"
                className="search-suggestion"
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => {
                  onSearch(product.name)
                  requestAnimationFrame(() =>
                    document
                      .getElementById(`product-card-${product.id}`)
                      ?.scrollIntoView({ behavior: 'smooth', block: 'center' }),
                  )
                }}
              >
                <img src={product.image} alt="" />
                <span>
                  <strong>{product.name}</strong>
                  <small>{product.category} · {product.color}</small>
                </span>
                <span aria-hidden="true">↗</span>
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="header-actions">
        <AppButton className="header-account" onClick={onOpenAccount}>
          Account
        </AppButton>
        <AppButton className="bag-button" onClick={onOpenCart}>
          Cart <span className="bag-count">{count}</span>
        </AppButton>
      </div>
    </header>
  )
}
