import './StorySection.css'
export function StorySection() {
  return (
    <section className="story-section" id="story">
      <div className="story-image">
        <img
          src="https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=1200&q=85"
          alt="Sunlight falling across a warm, considered store"
        />
        <span className="image-caption">
          A LITTLE MORE INTENTION. A LOT MORE EVERYDAY.
        </span>
      </div>
      <div className="story-copy">
        <span className="eyebrow">
          <i /> A NOTE FROM US
        </span>
        <h2>
          Less, but
          <br />
          <em>so much better.</em>
        </h2>
        <p>
          We believe the things around us should feel as good as they look. So we seek out
          everyday pieces made with care, meant to be used often, and kept for a long
          time.
        </p>
        <a className="text-link" href="#shop">
          A little more about Morrow <span>↗</span>
        </a>
        <div className="story-mark">m.</div>
      </div>
    </section>
  )
}
