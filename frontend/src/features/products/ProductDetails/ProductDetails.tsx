import type { Product } from '../../../types/shop'
import { formatPrice } from '../../../utils/formatPrice'
import './ProductDetails.css'

import { AppButton } from '../../../components/ui'

type Props = {
  product: Product | null
  onClose: () => void
  onAdd: (product: Product) => void
}

export function ProductDetails({ product, onClose, onAdd }: Props) {
  if (!product) return null

  const details = [
    ['Colour', product.color],
    ['Motif', product.motif],
    ['Border', product.border],
    ['Fabric', product.fabric],
    ['Origin', product.origin],
    ['Weaving', product.craftDetails],
    ['Blouse piece', product.blousePiece],
  ]

  return (
    <div
      className="details-backdrop"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <section
        className="details-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="product-details-title"
      >
        <AppButton className="details-close" onClick={onClose} aria-label="Close details">
          ×
        </AppButton>
        <div className="details-image-wrap">
          <img src={product.image} alt={product.name} />
        </div>
        <div className="details-content">
          <span className="details-kicker">{product.category}</span>
          <span className="details-code">{product.productCode}</span>
          <h2 id="product-details-title">{product.name}</h2>
          <strong className="details-price">{formatPrice(product.price)}</strong>
          <p className="details-description">{product.description}</p>
          <div className="details-grid">
            {details.map(([label, value]) => (
              <div className="details-row" key={label}>
                <span>{label}</span>
                <strong>{value || 'To be confirmed'}</strong>
              </div>
            ))}
          </div>
          <p className="verification-note">
            {product.verified
              ? 'Listing details have been reviewed by VAYRA.'
              : 'Fabric, handloom and Yeola-origin claims are pending verification.'}
          </p>
          <AppButton
            className="details-select-button"
            disabled={!product.stock}
            onClick={() => onAdd(product)}
          >
            {product.stock ? 'Add to selection' : 'Currently unavailable'}
          </AppButton>
        </div>
      </section>
    </div>
  )
}
