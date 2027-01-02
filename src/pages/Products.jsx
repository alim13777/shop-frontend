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
    <div className="catalog catalog-modern">
      <section className="catalog-content">
        <div className="catalog-heading">
          <div>
            <span className="catalog-eyebrow">مجموعه‌ی فروشگاه</span>
            <h1>{title}</h1>
            <p className="catalog-description">آثار و محصولات را بر اساس دسته‌بندی و ترتیب دلخواه پیدا کنید.</p>
          </div>
          {result && (
            <span className="catalog-result-count">
              {result.total.toLocaleString('fa-IR')} محصول
            </span>
          )}
        </div>

        <div className="catalog-toolbar" aria-label="فیلتر و مرتب‌سازی محصولات">
          <label className="catalog-select-field">
            <span className="catalog-select-icon"><Icon name="grid" size={18} /></span>
            <span className="catalog-select-copy">
              <small>نمایش دسته‌بندی</small>
              <select
                aria-label="فیلتر دسته‌بندی"
                value={category}
                onChange={(event) => setFilter('category', event.target.value)}
              >
                <option value="">همه‌ی دسته‌ها</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.slug}>
                    {c.name} ({c.products_count.toLocaleString('fa-IR')})
                  </option>
                ))}
              </select>
            </span>
            <Icon name="chevron-down" size={17} />
          </label>

          <label className="catalog-select-field catalog-sort-field">
            <span className="catalog-select-icon"><Icon name="sliders" size={18} /></span>
            <span className="catalog-select-copy">
              <small>مرتب‌سازی بر اساس</small>
              <select
                aria-label="مرتب‌سازی محصولات"
                value={sort}
                onChange={(event) => setFilter('sort', event.target.value)}
              >
                {SORTS.map(([value, label]) => (
                  <option key={value} value={value}>{label}</option>
                ))}
              </select>
            </span>
            <Icon name="chevron-down" size={17} />
          </label>

          {(category || sort || query) && (
            <button
              type="button"
              className="catalog-clear"
              onClick={() => setParams(new URLSearchParams())}
            >
              <Icon name="x" size={16} />
              پاک‌کردن فیلترها
            </button>
          )}
        </div>

        {query && (
          <div className="catalog-active-filters">
            <span>نتایج جستجو برای «{query}»</span>
            <button type="button" onClick={() => setFilter('q', '')} aria-label="حذف عبارت جستجو">
              <Icon name="x" size={14} />
            </button>
          </div>
        )}

        <ErrorModal text={error} />
        {result?.data.length === 0 && (
          <div className="empty">
            <Icon name="search" size={44} />
            <p>محصولی با این مشخصات پیدا نشد.</p>
            <button className="btn btn-ghost" onClick={() => setParams(new URLSearchParams())}>نمایش همه‌ی محصولات</button>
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
