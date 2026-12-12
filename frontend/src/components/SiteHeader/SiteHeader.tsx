import './SiteHeader.css'

type Props = {
  count: number
  query: string
  onSearch: (query: string) => void
  onNavigate: (path: string) => void
  onOpenCart: () => void
}

export function SiteHeader({ count, query, onSearch, onNavigate, onOpenCart }: Props) {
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
        aangan<span>.</span>
      </a>

      <label className="header-search">
        <span aria-hidden="true">⌕</span>
        <input
          type="search"
          value={query}
          onChange={(event) => onSearch(event.target.value)}
          placeholder="Search kurtas, shirts, jeans..."
          aria-label="Search clothing"
        />
      </label>

      <div className="header-actions">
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
        <button className="bag-button" onClick={onOpenCart}>
          Bag <span className="bag-count">{count}</span>
        </button>
      </div>
    </header>
  )
}
