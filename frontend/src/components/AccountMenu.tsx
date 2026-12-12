import './AccountMenu.css'

type Props = {
  open: boolean
  onClose: () => void
  onOpenCart: () => void
  onOpenAdmin: () => void
}

export function AccountMenu({ open, onClose, onOpenCart, onOpenAdmin }: Props) {
  if (!open) return null

  return (
    <div
      className="account-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <section
        className="account-menu"
        role="dialog"
        aria-modal="true"
        aria-labelledby="account-title"
      >
        <button
          className="account-close"
          onClick={onClose}
          aria-label="Close account menu"
        >
          ×
        </button>
        <span className="account-kicker">VAYRA · YOUR SPACE</span>
        <h2 id="account-title">Welcome to VAYRA</h2>
        <p>Customer accounts are not enabled in this catalogue yet.</p>
        <button
          className="account-selection-button"
          onClick={() => {
            onClose()
            onOpenCart()
          }}
        >
          View your saved selection
        </button>
        <button
          className="account-admin-button"
          onClick={() => {
            onClose()
            onOpenAdmin()
          }}
        >
          Store admin
        </button>
      </section>
    </div>
  )
}
