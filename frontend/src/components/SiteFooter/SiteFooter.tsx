import './SiteFooter.css'

type Props = { onNavigate: (path: string) => void }

export function SiteFooter({ onNavigate }: Props) {
  return (
    <footer className="site-footer">
      <a
        className="footer-wordmark"
        href="/"
        onClick={(event) => {
          event.preventDefault()
          onNavigate('/')
        }}
      >
        RĀJVI
      </a>
      <span>The Art of Indian Heritage</span>
      <span>Woven in Tradition, Designed for the World ♡</span>
      <span>© 2026 RĀJVI</span>
    </footer>
  )
}
