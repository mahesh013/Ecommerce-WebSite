import './SiteHeader.css'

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
        VAYRA<span>✳</span>
        <small>The Art of Indian Heritage</small>
      </a>

      <nav className="header-nav" aria-label="Main navigation">
        <a href="#shop">Paithani sarees</a>
        <a href="#heritage">The heritage</a>
      </nav>

      <label className="header-search">
        <span aria-hidden="true">⌕</span>
        <input
          type="search"
          value={query}
          onChange={(event) => onSearch(event.target.value)}
          placeholder="Search colours, motifs, collections"
          aria-label="Search Paithani sarees"
        />
      </label>

      <div className="header-actions">
        <button className="header-account" onClick={onOpenAccount}>
          Account
        </button>
        <button className="bag-button" onClick={onOpenCart}>
          Cart <span className="bag-count">{count}</span>
        </button>
        <a
          className="admin-link"
          href="/admin"
          onClick={(event) => {
            event.preventDefault()
            onNavigate('/admin')
          }}
        >
          Admin
        </a>
      </div>
    </header>
  )
}
