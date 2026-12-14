import './BottomNav.css'

import { AppButton } from './ui'

type Props = {
  count: number
  onHome: () => void
  onSarees: () => void
  onAccount: () => void
  onCart: () => void
}

type IconName = 'home' | 'grid' | 'person' | 'bag'

function NavIcon({ name }: { name: IconName }) {
  const paths: Record<IconName, string> = {
    home: 'M3 10.5 12 3l9 7.5M5.5 9v11h13V9M9 20v-6h6v6',
    grid: 'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z',
    person: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM4 21a8 8 0 0 1 16 0',
    bag: 'M5 8h14l1 13H4L5 8ZM9 8a3 3 0 0 1 6 0',
  }

  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d={paths[name]} />
    </svg>
  )
}

export function BottomNav({ count, onHome, onSarees, onAccount, onCart }: Props) {
  return (
    <nav className="bottom-nav" aria-label="Quick navigation">
      <AppButton onClick={onHome}>
        <NavIcon name="home" />
        <span>Home</span>
      </AppButton>
      <AppButton onClick={onSarees}>
        <NavIcon name="grid" />
        <span>Sarees</span>
      </AppButton>
      <AppButton onClick={onAccount}>
        <NavIcon name="person" />
        <span>Account</span>
      </AppButton>
      <AppButton onClick={onCart}>
        <span className="bottom-cart-icon">
          <NavIcon name="bag" />
          {count > 0 && <b>{count}</b>}
        </span>
        <span>Cart</span>
      </AppButton>
    </nav>
  )
}
