import type { Product } from '../types/shop'
import { ProductCatalog } from '../features/products/ProductCatalog'
import { StorySection } from '../components/StorySection/StorySection'
import { NewsletterSection } from '../components/NewsletterSection/NewsletterSection'
import './ShopPage.css'
type Props = {
  products: Product[]
  onAdd: (product: Product) => void
  onNotify: (message: string) => void
}
export function ShopPage({ products, onAdd, onNotify }: Props) {
  return (
    <>
      <section className="hero-section">
        <img
          className="hero-image"
          src="https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=2200&q=90"
          alt="A considered collection of everyday essentials"
        />
        <div className="hero-shade" />
        <div className="hero-copy">
          <span className="eyebrow light-eyebrow">
            <i /> GOOD THINGS, MADE FOR EVERY DAY
          </span>
          <h1>
            Make room
            <br />
            for <em>the good.</em>
          </h1>
          <p>
            Thoughtful finds for the spaces you make
            <br className="desktop-break" /> and the life you live in them.
          </p>
          <a className="button button-light" href="#shop">
            Explore the collection <span>↗</span>
          </a>
        </div>
        <div className="hero-side-note">
          OBJECTS FOR A SLOWER, SOFTER EVERYDAY <span>—</span> EST. 2024
        </div>
        <div className="hero-pagination">
          <span className="active" />
          <span />
          <span />
        </div>
      </section>
      <ProductCatalog products={products} onAdd={onAdd} />
      <StorySection />
      <NewsletterSection onNotify={onNotify} />
    </>
  )
}
