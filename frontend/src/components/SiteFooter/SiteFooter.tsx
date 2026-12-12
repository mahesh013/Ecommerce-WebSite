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
        VAYRA
      </a>
      <span>The Art of Indian Heritage</span>
      <span>© 2026 VAYRA</span>
    </footer>
  )
}
