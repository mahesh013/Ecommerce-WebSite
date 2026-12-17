import { formatPrice } from '../utils/formatPrice'
import { AppButton } from './ui'
import './MiniCart.css'

type Props = {
  count: number
  subtotal: number
  onOpen: () => void
}

export function MiniCart({ count, subtotal, onOpen }: Props) {
  if (!count) return null

  return (
    <AppButton className="mini-cart" onClick={onOpen}>
      <span className="mini-cart-count">{count}</span>
      <span className="mini-cart-label">
        View cart <small>{count} {count === 1 ? 'item' : 'items'}</small>
      </span>
      <strong>{formatPrice(subtotal)}</strong>
      <span className="mini-cart-arrow" aria-hidden="true">→</span>
    </AppButton>
  )
}
