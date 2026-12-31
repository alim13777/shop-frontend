import { Link } from 'react-router-dom'

// نوار روان عکس محصولات؛ نیمه‌ی دوم کپی نیمه‌ی اول است تا حلقه بی‌درز باشد.
export default function Marquee({ products }) {
  const items = (products || []).filter((p) => p.image_url)
  if (items.length < 3) return null

  const half = Array.from({ length: Math.ceil(10 / items.length) }, () => items).flat()
  return (
    <section className="marquee" aria-label="گزیده‌ی آثار">
      <div className="marquee-track" style={{ '--time': `${half.length * 5}s` }}>
        {[...half, ...half].map((p, i) => {
          const copy = i >= items.length
          return (
            <Link key={i} to={`/products/${p.slug}`} className="marquee-item" tabIndex={copy ? -1 : undefined} aria-hidden={copy || undefined}>
              <span className="marquee-media" data-tilt="12"><img src={p.image_url} alt="" loading="lazy" /></span>
              <span>{p.name}</span>
            </Link>
          )
        })}
      </div>
    </section>
  )
}
