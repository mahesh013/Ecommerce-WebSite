import './SiteHeader.css'

import { AppButton, AppInput } from '../ui'

type Props = {
  count: number
  query: string
  onSearch: (query: string) => void
  onNavigate: (path: string) => void
  onOpenAccount: () => void
  onOpenCart: () => void
}

export function SiteHeader({
  count,
  query,
  onSearch,
  onNavigate,
  onOpenAccount,
  onOpenCart,
}: Props) {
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

      <label className="header-search">
        <span aria-hidden="true">⌕</span>
        <AppInput
          type="search"
          value={query}
          onChange={(event) => onSearch(event.target.value)}
          placeholder="Search sarees, colours and motifs"
          aria-label="Search sarees, colours and motifs"
        />
      </label>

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
