import './SiteFooter.css'
type Props = { onNavigate: (path: string) => void }
export function SiteFooter({ onNavigate }: Props) {
  return (
    <footer className="site-footer">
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
      <span>Thoughtful things for the everyday.</span>
      <span>© 2026 Morrow Goods</span>
    </footer>
  )
}
