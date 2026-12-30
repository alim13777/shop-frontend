import { useCallback, useEffect, useState } from 'react'
import api, { STATUS_LABELS, errorMessage, toman } from '../api.js'
import { OrderCard } from './Orders.jsx'

const EMPTY_PRODUCT = { id: null, name: '', category_id: '', price: '', stock: '', description: '', is_active: true }
const EMPTY_CATEGORY = { id: null, name: '', slug: '' }

function ProductsTab({ categories, onError }) {
  const [products, setProducts] = useState([])
  const [form, setForm] = useState(EMPTY_PRODUCT)
  const [image, setImage] = useState(null)

  const load = useCallback(
    () => api.get('/admin/products').then(({ data }) => setProducts(data)).catch((e) => onError(errorMessage(e))),
    [onError],
  )
  useEffect(() => { load() }, [load])

  const save = async (e) => {
    e.preventDefault()
    onError('')
    const body = new FormData()
    for (const key of ['name', 'category_id', 'price', 'stock', 'description']) body.append(key, form[key] ?? '')
    body.append('is_active', form.is_active ? '1' : '0')
    if (image) body.append('image', image)
    // PHP فایل را در درخواست PUT نمی‌خواند؛ برای ویرایش از POST با ‎_method استفاده می‌شود.
    if (form.id) body.append('_method', 'PUT')
    try {
      await api.post(form.id ? `/admin/products/${form.id}` : '/admin/products', body)
      setForm(EMPTY_PRODUCT)
      setImage(null)
      e.target.reset()
      load()
    } catch (err) {
      onError(errorMessage(err))
    }
  }

  const remove = async (product) => {
    if (!window.confirm(`«${product.name}» حذف شود؟`)) return
    try {
      await api.delete(`/admin/products/${product.id}`)
      load()
    } catch (err) {
      onError(errorMessage(err))
    }
  }

  const field = (key) => ({ value: form[key] ?? '', onChange: (e) => setForm({ ...form, [key]: e.target.value }) })

  return (
    <div className="two-col">
      <div className="card">
        <table className="table">
          <thead><tr><th>نام</th><th>دسته</th><th>قیمت</th><th>موجودی</th><th>وضعیت</th><th></th></tr></thead>
          <tbody>
            {products.map((p) => (
              <tr key={p.id}>
                <td>{p.name}</td>
                <td>{p.category?.name}</td>
                <td>{toman(p.price)}</td>
                <td>{p.stock.toLocaleString('fa-IR')}</td>
                <td>{p.is_active ? 'فعال' : 'غیرفعال'}</td>
                <td className="actions">
                  <button className="btn btn-ghost" onClick={() => setForm({ ...EMPTY_PRODUCT, ...p })}>ویرایش</button>
                  <button className="btn btn-danger" onClick={() => remove(p)}>حذف</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <form className="card pad form" onSubmit={save}>
        <h2>{form.id ? 'ویرایش محصول' : 'محصول جدید'}</h2>
        <label>نام<input required {...field('name')} /></label>
        <label>دسته
          <select required {...field('category_id')}>
            <option value="">انتخاب کنید</option>
            {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </label>
        <label>قیمت (تومان)<input required type="number" min="0" dir="ltr" {...field('price')} /></label>
        <label>موجودی<input required type="number" min="0" dir="ltr" {...field('stock')} /></label>
        <label>توضیحات<textarea rows="3" {...field('description')} /></label>
        <label>تصویر<input type="file" accept="image/*" onChange={(e) => setImage(e.target.files[0] || null)} /></label>
        <label className="radio">
          <input type="checkbox" checked={form.is_active} onChange={(e) => setForm({ ...form, is_active: e.target.checked })} />
          <span>نمایش در فروشگاه</span>
        </label>
        <button className="btn block">{form.id ? 'ذخیره‌ی تغییرات' : 'افزودن محصول'}</button>
        {form.id && (
          <button type="button" className="btn btn-ghost block" onClick={() => setForm(EMPTY_PRODUCT)}>انصراف</button>
        )}
      </form>
    </div>
  )
}

function CategoriesTab({ categories, reload, onError }) {
  const [form, setForm] = useState(EMPTY_CATEGORY)

  const run = async (action) => {
    onError('')
    try {
      await action()
      setForm(EMPTY_CATEGORY)
      reload()
    } catch (err) {
      onError(errorMessage(err))
    }
  }

  const save = (e) => {
    e.preventDefault()
    const body = { name: form.name, slug: form.slug }
    run(() => (form.id ? api.put(`/admin/categories/${form.id}`, body) : api.post('/admin/categories', body)))
  }

  return (
    <div className="two-col">
      <div className="card">
        <table className="table">
          <thead><tr><th>نام</th><th>نامک</th><th>تعداد محصول</th><th></th></tr></thead>
          <tbody>
            {categories.map((c) => (
              <tr key={c.id}>
                <td>{c.name}</td>
                <td dir="ltr">{c.slug}</td>
                <td>{c.products_count.toLocaleString('fa-IR')}</td>
                <td className="actions">
                  <button className="btn btn-ghost" onClick={() => setForm(c)}>ویرایش</button>
                  <button
                    className="btn btn-danger"
                    onClick={() => window.confirm(`«${c.name}» حذف شود؟`) && run(() => api.delete(`/admin/categories/${c.id}`))}
                  >حذف</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <form className="card pad form" onSubmit={save}>
        <h2>{form.id ? 'ویرایش دسته' : 'دسته‌ی جدید'}</h2>
        <label>نام<input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></label>
        <label>نامک (حروف کوچک انگلیسی، عدد و خط تیره)
          <input required dir="ltr" pattern="[a-z0-9\-]+" value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} />
        </label>
        <button className="btn block">{form.id ? 'ذخیره‌ی تغییرات' : 'افزودن دسته'}</button>
        {form.id && (
          <button type="button" className="btn btn-ghost block" onClick={() => setForm(EMPTY_CATEGORY)}>انصراف</button>
        )}
      </form>
    </div>
  )
}

function OrdersTab({ onError }) {
  const [orders, setOrders] = useState(null)

  useEffect(() => {
    api.get('/admin/orders').then(({ data }) => setOrders(data)).catch((e) => onError(errorMessage(e)))
  }, [onError])

  const setStatus = async (order, status) => {
    onError('')
    try {
      const { data } = await api.patch(`/admin/orders/${order.id}`, { status })
      setOrders(orders.map((o) => (o.id === data.id ? data : o)))
    } catch (err) {
      onError(errorMessage(err))
    }
  }

  if (orders?.length === 0) return <p className="muted">سفارشی ثبت نشده است.</p>

  return orders?.map((order) => (
    <OrderCard key={order.id} order={order}>
      <div className="row">
        <span className="muted small">مشتری: {order.user?.name} (<span dir="ltr">{order.user?.phone}</span>)</span>
        <label className="inline">
          وضعیت
          <select value={order.status} onChange={(e) => setStatus(order, e.target.value)}>
            {Object.entries(STATUS_LABELS).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </select>
        </label>
      </div>
    </OrderCard>
  )) ?? <p className="muted">در حال بارگذاری…</p>
}

const TABS = [['products', 'محصولات'], ['categories', 'دسته‌بندی‌ها'], ['orders', 'سفارش‌ها']]

export default function Admin() {
  const [tab, setTab] = useState('products')
  const [categories, setCategories] = useState([])
  const [error, setError] = useState('')

  const loadCategories = useCallback(
    () => api.get('/categories').then(({ data }) => setCategories(data)).catch((e) => setError(errorMessage(e))),
    [],
  )
  useEffect(() => { loadCategories() }, [loadCategories])

  return (
    <>
      <h1>پنل مدیریت</h1>
      <div className="chips">
        {TABS.map(([key, label]) => (
          <button key={key} className={`chip ${tab === key ? 'active' : ''}`} onClick={() => { setError(''); setTab(key) }}>
            {label}
          </button>
        ))}
      </div>
      {error && <p className="error">{error}</p>}
      {tab === 'products' && <ProductsTab categories={categories} onError={setError} />}
      {tab === 'categories' && <CategoriesTab categories={categories} reload={loadCategories} onError={setError} />}
      {tab === 'orders' && <OrdersTab onError={setError} />}
    </>
  )
}
