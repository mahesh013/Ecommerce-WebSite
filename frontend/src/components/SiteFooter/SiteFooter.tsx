import './SiteFooter.css'

type Props = { onNavigate: (path: string) => void }

export function SiteFooter({ onNavigate }: Props) {
  return (
    <footer className="site-footer">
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
      <span>Indian clothing for everyday and celebration.</span>
      <span>© 2026 Aangan</span>
    </footer>
  )
}
