import type { Product } from '../../types/shop'
import { formatPrice } from '../../utils/formatPrice'
import './ProductCard.css'
type Props = { product: Product; onAdd: (product: Product) => void }
export function ProductCard({ product, onAdd }: Props) {
  return (
    <article className="product-card">
      <div className="product-image-wrap">
        <img src={product.image} alt={product.name} loading="lazy" />
        {product.badge && <span className="product-badge">{product.badge}</span>}
        <button
          className="quick-add"
          disabled={!product.stock}
          onClick={() => onAdd(product)}
        >
          {product.stock ? 'Add to bag' : 'Sold out'} <span>＋</span>
        </button>
      </div>
      <div className="product-meta">
        <div>
          <span className="product-category">{product.category}</span>
          <h3>{product.name}</h3>
        </div>
        <span className="product-price">{formatPrice(product.price)}</span>
      </div>
      <p className="product-description">{product.description}</p>
    </article>
  )
}
