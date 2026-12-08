import type { CartItem, Product } from '../../types/shop'
import { formatPrice } from '../../utils/formatPrice'
import './CartDrawer.css'
type Props = {
  open: boolean
  items: CartItem[]
  products: Product[]
  subtotal: number
  onClose: () => void
  onQuantity: (id: number, delta: number) => void
  onNotify: (message: string) => void
}
export function CartDrawer({
  open,
  items,
  products,
  subtotal,
  onClose,
  onQuantity,
  onNotify,
}: Props) {
  if (!open) return null
  return (
    <div
      className="overlay"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <aside className="side-panel">
        <div className="panel-heading">
          <div>
            <span className="eyebrow">YOUR GOOD THINGS</span>
            <h2>
              Your bag <span>({items.reduce((s, i) => s + i.quantity, 0)})</span>
            </h2>
          </div>
          <button className="close-button" onClick={onClose} aria-label="Close bag">
            ×
          </button>
        </div>
        {items.length ? (
          <>
            <div className="cart-lines">
              {items.map((item) => {
                const p = products.find((x) => x.id === item.productId)
                return p ? (
                  <div className="cart-line" key={p.id}>
                    <img src={p.image} alt="" />
                    <div className="cart-line-info">
                      <span className="product-category">{p.category}</span>
                      <h3>{p.name}</h3>
                      <span>{formatPrice(p.price)}</span>
                      <div className="quantity-control">
                        <button
                          onClick={() => onQuantity(p.id, -1)}
                          aria-label="Remove one"
                        >
                          −
                        </button>
                        <span>{item.quantity}</span>
                        <button onClick={() => onQuantity(p.id, 1)} aria-label="Add one">
                          ＋
                        </button>
                      </div>
                    </div>
                    <strong>{formatPrice(p.price * item.quantity)}</strong>
                  </div>
                ) : null
              })}
            </div>
            <div className="cart-footer">
              <div className="subtotal">
                <span>Subtotal</span>
                <strong>{formatPrice(subtotal)}</strong>
              </div>
              <p>Shipping across India is free on orders over ₹1,999.</p>
              <button
                className="button checkout-button"
                onClick={() => onNotify('Checkout is coming soon.')}
              >
                Continue to checkout <span>→</span>
              </button>
            </div>
          </>
        ) : (
          <div className="empty-cart">
            <span>♡</span>
            <h3>Your bag is taking a breather.</h3>
            <p>Find something lovely to bring home.</p>
            <button className="button" onClick={onClose}>
              Explore the shop
            </button>
          </div>
        )}
      </aside>
    </div>
  )
}
