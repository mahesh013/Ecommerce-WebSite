import './SiteHeader.css'
type Props = {
  count: number
  onNavigate: (path: string) => void
  onOpenCart: () => void
}
export function SiteHeader({ count, onNavigate, onOpenCart }: Props) {
  return (
    <header className="site-header">
      <a
        className="wordmark"
        href="/"
        onClick={(e) => {
          e.preventDefault()
          onNavigate('/')
        }}
      >
        morrow<span>.</span>
      </a>
      <nav className="main-nav" aria-label="Main navigation">
        <a href="#shop">Shop all</a>
        <a href="#shop">Home goods</a>
        <a href="#shop">Wear it</a>
        <a href="#story">Our story</a>
      </nav>
      <div className="header-actions">
        <a
          className="admin-link"
          href="/admin"
          onClick={(e) => {
            e.preventDefault()
            onNavigate('/admin')
          }}
        >
          Store admin
        </a>
        <button className="bag-button" onClick={onOpenCart}>
          Bag <span className="bag-count">{count}</span>
        </button>
      </div>
    </header>
  )
}
