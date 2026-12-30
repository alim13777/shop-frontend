import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import api, { errorMessage } from '../api.js'
import Icon, { categoryIcon } from '../components/Icons.jsx'
import { ErrorModal } from '../components/Modal.jsx'
import ProductCard, { ProductSkeletons } from '../components/ProductCard.jsx'

const SORTS = [['', 'جدیدترین'], ['price_asc', 'ارزان‌ترین'], ['price_desc', 'گران‌ترین']]

export default function Products({ categories }) {
  const [params, setParams] = useSearchParams()
  const [result, setResult] = useState(null)
  const [error, setError] = useState('')
  const category = params.get('category') || ''
  const sort = params.get('sort') || ''
  const query = params.get('q') || ''

  useEffect(() => {
    setError('')
    setResult(null)
    api
      .get('/products', { params: Object.fromEntries(params) })
      .then(({ data }) => setResult(data))
      .catch((e) => setError(errorMessage(e)))
  }, [params])

  // هر تغییر فیلتر، صفحه را به اول برمی‌گرداند.
  const setFilter = (key, value) => {
    const next = new URLSearchParams(params)
    value ? next.set(key, value) : next.delete(key)
    if (key !== 'page') next.delete('page')
    setParams(next)
  }

  const title = categories.find((c) => c.slug === category)?.name || 'همه‌ی محصولات'

  return (
    <div className="catalog">
      <aside className="panel side">
        <h3>دسته‌بندی</h3>
        <button className={`side-link ${category === '' ? 'active' : ''}`} onClick={() => setFilter('category', '')}>
          <Icon name="box" size={18} />همه‌ی دسته‌ها
        </button>
        {categories.map((c) => (
          <button
            key={c.id}
            className={`side-link ${category === c.slug ? 'active' : ''}`}
            onClick={() => setFilter('category', c.slug)}
          >
            <Icon name={categoryIcon(c.slug)} size={18} />
            {c.name}
            <span>{c.products_count.toLocaleString('fa-IR')}</span>
          </button>
        ))}
      </aside>

      <section>
        <div className="catalog-head">
          <div>
            <h1>{title}</h1>
            {query && (
              <button className="pill active" onClick={() => setFilter('q', '')}>
                جستجو: {query} ✕
              </button>
            )}
          </div>
          <div className="pills">
            <span className="muted small">مرتب‌سازی:</span>
            {SORTS.map(([value, label]) => (
              <button key={value} className={`pill ${sort === value ? 'active' : ''}`} onClick={() => setFilter('sort', value)}>
                {label}
              </button>
            ))}
          </div>
        </div>

        <ErrorModal text={error} />
        {result?.data.length === 0 && (
          <div className="empty">
            <Icon name="search" size={44} />
            <p>محصولی با این مشخصات پیدا نشد.</p>
          </div>
        )}

        <div className="grid">
          {result ? result.data.map((p, i) => <ProductCard key={p.id} product={p} index={i} />) : !error && <ProductSkeletons />}
        </div>

        {result && result.last_page > 1 && (
          <div className="pager">
            <button
              className="btn btn-ghost"
              disabled={result.current_page <= 1}
              onClick={() => setFilter('page', String(result.current_page - 1))}
            >
              قبلی
            </button>
            <span className="muted">
              صفحه‌ی {result.current_page.toLocaleString('fa-IR')} از {result.last_page.toLocaleString('fa-IR')}
            </span>
            <button
              className="btn btn-ghost"
              disabled={result.current_page >= result.last_page}
              onClick={() => setFilter('page', String(result.current_page + 1))}
            >
              بعدی
            </button>
          </div>
        )}
      </section>
    </div>
  )
}
