import './NewsletterSection.css'
type Props = { onNotify: (message: string) => void }
export function NewsletterSection({ onNotify }: Props) {
  return (
    <section className="newsletter">
      <span className="eyebrow light-eyebrow">
        <i /> THE OCCASIONAL NOTE
      </span>
      <h2>
        A good thing in
        <br />
        <em>your inbox.</em>
      </h2>
      <p>New finds, thoughtful stories, and 10% off your first order.</p>
      <form
        onSubmit={(e) => {
          e.preventDefault()
          onNotify('You’re on the list. Talk soon!')
        }}
      >
        <input
          type="email"
          aria-label="Email address"
          placeholder="Your email address"
          required
        />
        <button>
          Count me in <span>↗</span>
        </button>
      </form>
      <small>Only the good stuff. Unsubscribe whenever you like.</small>
      <span className="newsletter-star">✳</span>
    </section>
  )
}
