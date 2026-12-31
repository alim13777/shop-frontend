import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import Icon, { categoryIcon } from './Icons.jsx'

const link = (c) => `/products?category=${encodeURIComponent(c.slug)}`

// چرخ دسته‌ها: نام دسته‌ها یکی‌یکی به وسط می‌آیند و دو عکس سه‌بعدی کنار آن عوض می‌شوند.
export default function CategoryWheel({ categories, products }) {
  const [active, setActive] = useState(0)
  const [paused, setPaused] = useState(false)
  const count = categories.length

  useEffect(() => {
    if (paused || count < 2 || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const timer = setInterval(() => setActive((i) => (i + 1) % count), 2200)
    return () => clearInterval(timer)
  }, [paused, count])

  if (count === 0) return null

  const current = categories[active % count]
  const photos = [
    ...(products || []).filter((p) => p.category?.slug === current.slug).map((p) => p.image_url),
    current.image_url,
  ].filter(Boolean)

  // فاصله از ردیف وسط، از دو طرف؛ ردیف‌هایی که دور می‌زنند همیشه پنهان‌اند.
  const offsetOf = (i) => {
    const d = (i - (active % count) + count) % count
    return d > count / 2 ? d - count : d
  }

  return (
    <section
      className="wheel"
      aria-label="دسته‌بندی آثار"
      onPointerEnter={() => setPaused(true)}
      onPointerLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      {photos.length > 0 && (
        <>
          <div className="wheel-side start" key={`s${current.id}`} aria-hidden="true"><img src={photos[0]} alt="" /></div>
          <div className="wheel-side end" key={`e${current.id}`} aria-hidden="true"><img src={photos[1] || photos[0]} alt="" /></div>
        </>
      )}
      <p className="wheel-lead">با افتخار، دست‌ساخته‌ی هنرمندان ایرانی</p>
      <div className="wheel-list">
        {categories.map((c, i) => {
          const offset = offsetOf(i)
          const hidden = Math.abs(offset) > 1
          return (
            <Link
              key={c.id}
              to={link(c)}
              className={`wheel-item ${offset === 0 ? 'active' : ''} ${hidden ? 'far' : ''}`}
              style={{ '--o': offset }}
              tabIndex={hidden ? -1 : undefined}
              aria-hidden={hidden || undefined}
            >
              <span className="wheel-thumb">
                {c.image_url ? <img src={c.image_url} alt="" /> : <Icon name={categoryIcon(c.slug)} size={30} />}
              </span>
              {c.name}
            </Link>
          )
        })}
      </div>
      <Link to={link(current)} className="btn btn-lg">دیدن آثار این دسته</Link>
    </section>
  )
}
