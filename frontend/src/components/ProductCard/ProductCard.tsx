import type { Product } from '../../types/shop'
import { formatPrice } from '../../utils/formatPrice'
import './ProductCard.css'

import { AppButton } from '../ui'

type Props = {
  product: Product
  onAdd: (product: Product) => void
  onView: (product: Product) => void
}

export function ProductCard({ product, onAdd, onView }: Props) {
  return (
    <article className="product-card">
      <AppButton className="product-image-button" onClick={() => onView(product)}>
        <img src={product.image} alt={product.name} loading="lazy" />
        {product.badge && <span className="product-badge">{product.badge}</span>}
      </AppButton>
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
          {product.stock ? 'Add to selection' : 'Unavailable'}
        </AppButton>
      </div>
    </article>
  )
}
