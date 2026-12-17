import type { Product } from '../../types/shop'
import { formatPrice } from '../../utils/formatPrice'
import './ProductCard.css'

import { AppButton } from '../ui'

type Props = {
  product: Product
  onAdd: (product: Product) => void
  onView: (product: Product) => void
  isFavorite?: boolean
  onToggleFavorite?: (product: Product) => void
}

export function ProductCard({
  product,
  onAdd,
  onView,
  isFavorite = false,
  onToggleFavorite,
}: Props) {
  return (
    <article className="product-card" id={`product-card-${product.id}`}>
      <div className="product-image-wrap">
        <AppButton className="product-image-button" onClick={() => onView(product)}>
          <img src={product.image} alt={product.name} loading="lazy" />
          {product.badge && <span className="product-badge">{product.badge}</span>}
        </AppButton>
        {onToggleFavorite && (
          <AppButton
            className={`favorite-button${isFavorite ? ' is-favorite' : ''}`}
            aria-label={
              isFavorite
                ? `Remove ${product.name} from saved items`
                : `Save ${product.name}`
            }
            aria-pressed={isFavorite}
            onClick={() => onToggleFavorite(product)}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M20.8 8.7c0 5.1-8.8 11-8.8 11s-8.8-5.9-8.8-11A4.7 4.7 0 0 1 12 6a4.7 4.7 0 0 1 8.8 2.7Z" />
            </svg>
          </AppButton>
        )}
      </div>
      <div className="product-meta">
        <div className="product-title-group">
          <span className="product-category">{product.category}</span>
          <h3>{product.name}</h3>
          <span className="product-code">{product.productCode}</span>
        </div>
        <span className="product-price">{formatPrice(product.price)}</span>
      </div>
      <div className="product-card-actions">
        <AppButton className="view-details-button" onClick={() => onView(product)}>
          View details
        </AppButton>
        <AppButton
          className="select-product-button"
          disabled={!product.stock}
          onClick={() => onAdd(product)}
        >
          {product.stock ? 'Add to cart' : 'Unavailable'}
        </AppButton>
      </div>
    </article>
  )
}
