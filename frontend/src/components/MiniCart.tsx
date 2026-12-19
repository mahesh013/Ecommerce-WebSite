import { formatPrice } from '../utils/formatPrice'
import { AppButton } from './ui'
import './MiniCart.css'

type Props = {
  count: number
  subtotal: number
  image?: string
  onOpen: () => void
}

export function MiniCart({ count, subtotal, image, onOpen }: Props) {
  if (!count) return null

  return (
    <AppButton className="mini-cart" onClick={onOpen}>
      {image && <img className="mini-cart-image" src={image} alt="" />}
      <span className="mini-cart-label">
        View cart <small>{count} {count === 1 ? 'item' : 'items'}</small>
      </span>
      <strong>{formatPrice(subtotal)}</strong>
      <span className="mini-cart-arrow" aria-hidden="true">→</span>
    </AppButton>
  )
}
