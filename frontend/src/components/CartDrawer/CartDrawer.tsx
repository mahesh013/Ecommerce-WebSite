import type { CartItem, Product } from '../../types/shop'
import { formatPrice } from '../../utils/formatPrice'
import './CartDrawer.css'

import { AppButton } from '../ui'

type Props = {
  open: boolean
  items: CartItem[]
  products: Product[]
  subtotal: number
  onClose: () => void
  onCheckout: () => void
  onQuantity: (id: number, delta: number) => void
}

export function CartDrawer({
  open,
  items,
  products,
  subtotal,
  onClose,
  onCheckout,
  onQuantity,
}: Props) {
  if (!open) return null

  return (
    <div
      className="selection-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <aside className="selection-panel" aria-label="Shopping cart">
        <div className="selection-heading">
          <div>
            <span className="selection-kicker">RĀJVI · PAITHANI COLLECTION</span>
            <h2>
              Your cart{' '}
              <span>({items.reduce((sum, item) => sum + item.quantity, 0)})</span>
            </h2>
          </div>
          <AppButton
            className="selection-close"
            onClick={onClose}
            aria-label="Close cart"
          >
            ×
          </AppButton>
        </div>

        {items.length ? (
          <>
            <div className="selection-lines">
              {items.map((item) => {
                const product = products.find((entry) => entry.id === item.productId)
                if (!product) return null
                return (
                  <div className="selection-line" key={product.id}>
                    <img src={product.image} alt="" />
                    <div className="selection-line-info">
                      <span>{product.productCode}</span>
                      <h3>{product.name}</h3>
                      <strong>{formatPrice(product.price)}</strong>
                      <div className="selection-quantity">
                        <AppButton
                          onClick={() => onQuantity(product.id, -1)}
                          aria-label="Remove one"
                        >
                          −
                        </AppButton>
                        <span>{item.quantity}</span>
                        <AppButton
                          onClick={() => onQuantity(product.id, 1)}
                          aria-label="Add one"
                        >
                          ＋
                        </AppButton>
                      </div>
                    </div>
                    <b>{formatPrice(product.price * item.quantity)}</b>
                  </div>
                )
              })}
            </div>
            <div className="selection-total">
              <span>Listed price total</span>
              <strong>{formatPrice(subtotal)}</strong>
            </div>
            <p className="selection-note">
              Secure payment is handled by Razorpay.
            </p>
            <AppButton className="cart-checkout-button" onClick={onCheckout}>
              Continue to checkout
            </AppButton>
          </>
        ) : (
          <div className="selection-empty">
            <span>❋</span>
            <h3>Your cart is waiting.</h3>
            <p>Add a Paithani saree here while you explore the collection.</p>
            <AppButton onClick={onClose}>Continue exploring</AppButton>
          </div>
        )}
      </aside>
    </div>
  )
}
