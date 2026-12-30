import { useCallback, useEffect, useState } from 'react'
import api, { STATUS_LABELS, errorMessage, toman } from '../api.js'
import { useShop } from '../store.jsx'
import Icon from '../components/Icons.jsx'
import Reveal from '../components/Reveal.jsx'
import DataTable from '../components/DataTable.jsx'
import { OrderCard } from './Orders.jsx'

const EMPTY_PRODUCT = { id: null, name: '', category_id: '', price: '', stock: '', description: '', is_active: true }
const EMPTY_CATEGORY = { id: null, name: '', slug: '' }

// سرور عکس بزرگ‌تر از ۲ مگابایت را نمی‌پذیرد؛ عکس‌های بزرگ (مثلاً عکس گوشی) پیش از ارسال
// در مرورگر تا ضلع ۱۶۰۰ پیکسل کوچک و به JPEG تبدیل می‌شوند. اگر نشد، همان فایل اصلی برمی‌گردد.
async function shrinkImage(file, maxSide = 1600) {
  if (!file || !file.type.startsWith('image/') || file.size < 400 * 1024) return file
  try {
    const bitmap = await createImageBitmap(file)
    const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height))
    const canvas = document.createElement('canvas')
    canvas.width = Math.round(bitmap.width * scale)
    canvas.height = Math.round(bitmap.height * scale)
    const ctx = canvas.getContext('2d')
    ctx.fillStyle = '#fff' // زمینه‌ی سفید برای عکس‌های شفاف
    ctx.fillRect(0, 0, canvas.width, canvas.height)
    ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
    const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.85))
    if (!blob || blob.size >= file.size) return file
    return new File([blob], file.name.replace(/\.\w+$/, '') + '.jpg', { type: 'image/jpeg' })
  } catch {
    return file
  }
}

// بعد از زدن «ویرایش»، فرم را (که ممکن است زیر جدول باشد) جلوی چشم می‌آورد.
const showForm = () => setTimeout(() => document.querySelector('.admin form.form')?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 0)

function ProductsTab({ categories, onError }) {
  const [products, setProducts] = useState(null)
  const [form, setForm] = useState(EMPTY_PRODUCT)
  const [image, setImage] = useState(null)
  const [extras, setExtras] = useState([]) // عکس‌های بیشترِ تازه انتخاب‌شده که هنوز ذخیره نشده‌اند

  // حذف یکی از عکس‌های بیشترِ ذخیره‌شده؛ بلافاصله روی سرور انجام می‌شود.
  const removeImage = async (img) => {
    if (!window.confirm('این عکس حذف شود؟')) return
    try {
      await api.delete(`/admin/product-images/${img.id}`)
      setForm((f) => ({ ...f, images: f.images.filter((i) => i.id !== img.id) }))
      load()
    } catch (err) {
      onError(errorMessage(err))
    }
  }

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
    for (const file of extras) body.append('images[]', file)
    // PHP فایل را در درخواست PUT نمی‌خواند؛ برای ویرایش از POST با ‎_method استفاده می‌شود.
    if (form.id) body.append('_method', 'PUT')
    try {
      await api.post(form.id ? `/admin/products/${form.id}` : '/admin/products', body)
      setForm(EMPTY_PRODUCT)
      setImage(null)
      setExtras([])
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
      <DataTable
        title="محصولات"
        rows={products ?? []}
        loading={!products}
        activeKey={form.id}
        emptyText="هنوز محصولی ثبت نشده است"
        columns={[
          {
            key: 'name', label: 'نام', sortable: true,
            render: (p) => (
              <span className="dt-product">
                {p.image_url ? <img src={p.image_url} alt="" loading="lazy" /> : <span className="dt-thumb"><Icon name="box" size={18} /></span>}
                {p.name}
              </span>
            ),
          },
          { key: 'category', label: 'دسته', sortable: true, value: (p) => p.category?.name, render: (p) => p.category?.name ?? '—' },
          { key: 'price', label: 'قیمت', sortable: true, render: (p) => toman(p.price) },
          {
            key: 'stock', label: 'موجودی', sortable: true,
            render: (p) => <b className={p.stock < 1 ? 'danger' : p.stock <= 5 ? 'warn' : ''}>{p.stock.toLocaleString('fa-IR')}</b>,
          },
          {
            key: 'is_active', label: 'وضعیت', sortable: true, value: (p) => (p.is_active ? 'فعال' : 'غیرفعال'),
            render: (p) => <span className={`pill ${p.is_active ? 'st-delivered' : 'st-cancelled'}`}>{p.is_active ? 'فعال' : 'غیرفعال'}</span>,
          },
        ]}
        rowActions={[
          { label: 'ویرایش', icon: 'edit', tone: 'primary', onAction: (p) => { setForm({ ...EMPTY_PRODUCT, ...p }); showForm() } },
          { label: 'حذف', icon: 'trash', tone: 'danger', onAction: remove },
        ]}
      />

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
        <label>تصویر اصلی
          <input type="file" accept="image/*" onChange={async (e) => setImage(await shrinkImage(e.target.files[0] || null))} />
        </label>
        {(image || form.image_url) && (
          <img className="form-preview" src={image ? URL.createObjectURL(image) : form.image_url} alt="پیش‌نمایش تصویر اصلی" />
        )}
        <label>عکس‌های بیشتر (می‌توانید چند فایل را با هم انتخاب کنید)
          <input
            type="file"
            accept="image/*"
            multiple
            onChange={async (e) => setExtras(await Promise.all([...e.target.files].map((f) => shrinkImage(f))))}
          />
        </label>
        {(form.images?.length > 0 || extras.length > 0) && (
          <div className="form-gallery">
            {form.images?.map((img) => (
              <span key={img.id} className="form-thumb">
                <img src={img.url} alt="" />
                <button type="button" aria-label="حذف این عکس" onClick={() => removeImage(img)}><Icon name="trash" size={14} /></button>
              </span>
            ))}
            {extras.map((file, i) => (
              <span key={`${file.name}-${i}`} className="form-thumb new" title="هنوز ذخیره نشده">
                <img src={URL.createObjectURL(file)} alt="" />
              </span>
            ))}
          </div>
        )}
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
      <DataTable
        title="دسته‌بندی‌ها"
        rows={categories}
        activeKey={form.id}
        emptyText="هنوز دسته‌ای ثبت نشده است"
        columns={[
          { key: 'name', label: 'نام', sortable: true },
          { key: 'slug', label: 'نامک', sortable: true, ltr: true },
          { key: 'products_count', label: 'تعداد محصول', sortable: true, render: (c) => c.products_count.toLocaleString('fa-IR') },
        ]}
        rowActions={[
          { label: 'ویرایش', icon: 'edit', tone: 'primary', onAction: (c) => { setForm(c); showForm() } },
          {
            label: 'حذف', icon: 'trash', tone: 'danger',
            onAction: (c) => window.confirm(`«${c.name}» حذف شود؟`) && run(() => api.delete(`/admin/categories/${c.id}`)),
          },
        ]}
      />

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

function LocationsTab({ onError }) {
  const [provinces, setProvinces] = useState(null)
  const [selectedId, setSelectedId] = useState(null)
  const [provinceName, setProvinceName] = useState('')
  const [cityName, setCityName] = useState('')
  const selected = provinces?.find((p) => p.id === selectedId) || null

  const load = useCallback(
    () => api.get('/admin/provinces')
      .then(({ data }) => {
        setProvinces(data)
        setSelectedId((id) => (data.some((p) => p.id === id) ? id : data[0]?.id ?? null))
      })
      .catch((e) => onError(errorMessage(e))),
    [onError],
  )
  useEffect(() => { load() }, [load])

  const run = async (action) => {
    onError('')
    try {
      const result = await action()
      await load()
      return result
    } catch (err) {
      onError(errorMessage(err))
    }
  }

  const addProvince = async (e) => {
    e.preventDefault()
    const result = await run(() => api.post('/admin/provinces', { name: provinceName.trim() }))
    if (result) {
      setProvinceName('')
      setSelectedId(result.data.id)
    }
  }

  const addCity = async (e) => {
    e.preventDefault()
    if (await run(() => api.post(`/admin/provinces/${selected.id}/cities`, { name: cityName.trim() }))) setCityName('')
  }

  const rename = (label, current, url) => {
    const name = window.prompt(`نام جدید ${label}:`, current)?.trim()
    if (name && name !== current) run(() => api.put(url, { name }))
  }

  if (!provinces) return <p className="muted">در حال بارگذاری…</p>

  return (
    <div className="two-col">
      {/* key: با عوض شدن استان، جستجو و صفحه‌ی جدول از نو شروع می‌شود */}
      <DataTable
        key={selectedId}
        title={selected ? `شهرستان‌های استان ${selected.name}` : 'شهرستان‌ها'}
        rows={selected?.cities ?? []}
        emptyText="هنوز شهرستانی ثبت نشده است"
        columns={[{ key: 'name', label: 'نام شهرستان', sortable: true }]}
        toolbar={selected && (
          <form className="inline" onSubmit={addCity}>
            <input required placeholder="نام شهرستان جدید" value={cityName} onChange={(e) => setCityName(e.target.value)} />
            <button className="btn">افزودن</button>
          </form>
        )}
        rowActions={[
          { label: 'ویرایش', icon: 'edit', tone: 'primary', onAction: (c) => rename('شهرستان', c.name, `/admin/cities/${c.id}`) },
          {
            label: 'حذف', icon: 'trash', tone: 'danger',
            onAction: (c) => window.confirm(`شهرستان «${c.name}» حذف شود؟`) && run(() => api.delete(`/admin/cities/${c.id}`)),
          },
        ]}
      />

      <div className="card pad form">
        <h2>استان‌ها <span className="count">{provinces.length.toLocaleString('fa-IR')} مورد</span></h2>
        <label>انتخاب استان
          <select value={selectedId ?? ''} onChange={(e) => setSelectedId(Number(e.target.value))}>
            {provinces.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select>
        </label>
        {selected && (
          <div className="actions">
            <button className="btn btn-ghost" onClick={() => rename('استان', selected.name, `/admin/provinces/${selected.id}`)}>
              ویرایش نام استان
            </button>
            <button
              className="btn btn-danger"
              onClick={() =>
                window.confirm(`استان «${selected.name}» با ${selected.cities.length} شهرستانش حذف شود؟`) &&
                run(() => api.delete(`/admin/provinces/${selected.id}`))}
            >حذف استان</button>
          </div>
        )}
        <form className="form" onSubmit={addProvince}>
          <label>استان جدید
            <input required placeholder="نام استان" value={provinceName} onChange={(e) => setProvinceName(e.target.value)} />
          </label>
          <button className="btn block">افزودن استان</button>
        </form>
      </div>
    </div>
  )
}

const EMPTY_USER = { id: null, name: '', phone: '', password: '', is_admin: false }

function UsersTab({ onError }) {
  const { user: me, toast } = useShop()
  const [users, setUsers] = useState(null)
  const [form, setForm] = useState(EMPTY_USER)

  const load = useCallback(
    () => api.get('/admin/users').then(({ data }) => setUsers(data)).catch((e) => onError(errorMessage(e))),
    [onError],
  )
  useEffect(() => { load() }, [load])

  const save = async (e) => {
    e.preventDefault()
    onError('')
    const body = { name: form.name, phone: form.phone, is_admin: form.is_admin }
    if (form.password) body.password = form.password
    try {
      await (form.id ? api.put(`/admin/users/${form.id}`, body) : api.post('/admin/users', body))
      toast(form.id ? 'تغییرات کاربر ذخیره شد' : 'کاربر جدید ساخته شد')
      setForm(EMPTY_USER)
      load()
    } catch (err) {
      onError(errorMessage(err))
    }
  }

  const remove = async (u) => {
    if (!window.confirm(`کاربر «${u.name}» حذف شود؟`)) return
    onError('')
    try {
      await api.delete(`/admin/users/${u.id}`)
      load()
    } catch (err) {
      onError(errorMessage(err))
    }
  }

  return (
    <div className="two-col">
      <DataTable
        title="کاربران"
        rows={users ?? []}
        loading={!users}
        activeKey={form.id}
        emptyText="کاربری ثبت نشده است"
        columns={[
          {
            key: 'name', label: 'نام', sortable: true,
            render: (u) => <>{u.name}{u.id === me?.id && <span className="count">شما</span>}</>,
          },
          { key: 'phone', label: 'شماره موبایل', sortable: true, ltr: true },
          {
            key: 'is_admin', label: 'نقش', sortable: true, value: (u) => (u.is_admin ? 'مدیر' : 'مشتری'),
            render: (u) => <span className={`pill ${u.is_admin ? 'st-shipped' : 'st-cancelled'}`}>{u.is_admin ? 'مدیر' : 'مشتری'}</span>,
          },
          { key: 'orders_count', label: 'سفارش‌ها', sortable: true, render: (u) => fa(u.orders_count) },
          { key: 'spent', label: 'جمع خرید', sortable: true, render: (u) => toman(u.spent) },
          {
            key: 'created_at', label: 'تاریخ عضویت', sortable: true,
            render: (u) => new Date(u.created_at).toLocaleDateString('fa-IR'),
          },
        ]}
        rowActions={[
          { label: 'ویرایش', icon: 'edit', tone: 'primary', onAction: (u) => { setForm({ ...EMPTY_USER, ...u }); showForm() } },
          { label: 'حذف', icon: 'trash', tone: 'danger', onAction: remove },
        ]}
      />

      <form className="card pad form" onSubmit={save}>
        <h2>{form.id ? 'ویرایش کاربر' : 'کاربر جدید'}</h2>
        <label>نام<input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></label>
        <label>شماره موبایل
          <input required type="tel" dir="ltr" placeholder="09xxxxxxxxx" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
        </label>
        <label>{form.id ? 'رمز عبور جدید (اگر خالی بماند عوض نمی‌شود)' : 'رمز عبور (دست‌کم ۸ نویسه)'}
          <input
            type="password"
            dir="ltr"
            autoComplete="new-password"
            minLength={8}
            required={!form.id}
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
          />
        </label>
        <label className="radio">
          <input type="checkbox" checked={form.is_admin} onChange={(e) => setForm({ ...form, is_admin: e.target.checked })} />
          <span>دسترسی مدیریت</span>
        </label>
        <button className="btn block">{form.id ? 'ذخیره‌ی تغییرات' : 'افزودن کاربر'}</button>
        {form.id && (
          <button type="button" className="btn btn-ghost block" onClick={() => setForm(EMPTY_USER)}>انصراف</button>
        )}
      </form>
    </div>
  )
}

const fa = (n) => Number(n).toLocaleString('fa-IR')

function Dashboard({ onError, goTo }) {
  const [stats, setStats] = useState(null)

  useEffect(() => {
    api.get('/admin/dashboard').then(({ data }) => setStats(data)).catch((e) => onError(errorMessage(e)))
  }, [onError])

  if (!stats) return <p className="muted">در حال بارگذاری…</p>

  const cards = [
    ['wallet', 'درآمد (سفارش‌های پرداخت‌شده)', toman(stats.revenue), `${fa(stats.paid_orders)} سفارش پرداخت‌شده`, 'gold'],
    ['cart', 'کل سفارش‌ها', fa(stats.orders), `${fa(stats.pending_orders)} در انتظار پرداخت`, 'blue'],
    ['box', 'محصولات', fa(stats.products), `${fa(stats.out_of_stock)} ناموجود · ${fa(stats.inactive_products)} غیرفعال`, 'teal'],
    ['user', 'مشتریان', fa(stats.customers), 'حساب‌های ثبت‌نام‌شده', 'red'],
  ]
  const maxOrders = Math.max(1, ...stats.days.map((d) => d.orders))
  const maxTop = Math.max(1, ...stats.top_products.map((p) => p.quantity))

  return (
    <>
      <div className="stat-cards">
        {cards.map(([icon, label, value, note, tone], i) => (
          <Reveal key={label} className={`stat-card stat-${tone}`} delay={i * 80}>
            <span className="stat-icon"><Icon name={icon} size={24} /></span>
            <div>
              <span className="stat-label">{label}</span>
              <strong>{value}</strong>
              <span className="stat-note">{note}</span>
            </div>
          </Reveal>
        ))}
      </div>

      <div className="dash-grid">
        <section className="card pad">
          <h2>سفارش‌های هفت روز اخیر</h2>
          <div className="bars">
            {stats.days.map((d) => (
              <div key={d.date} className="bar-col" title={`${fa(d.orders)} سفارش · ${toman(d.revenue)}`}>
                <span className="bar-value">{fa(d.orders)}</span>
                <span className="bar" style={{ height: `${(d.orders / maxOrders) * 100}%` }} />
                <span className="bar-label">{/* ساعت ظهر تا اختلاف منطقه‌ی زمانی روز را جابه‌جا نکند */}
                {new Date(`${d.date}T12:00:00`).toLocaleDateString('fa-IR', { weekday: 'short' })}</span>
              </div>
            ))}
          </div>
        </section>

        <section className="card pad">
          <h2>وضعیت سفارش‌ها</h2>
          {Object.entries(stats.by_status).map(([status, count]) => (
            <div key={status} className="meter-row">
              <span>{STATUS_LABELS[status] || status}</span>
              <span className="meter"><i className={`st-${status}`} style={{ width: `${stats.orders ? (count / stats.orders) * 100 : 0}%` }} /></span>
              <b>{fa(count)}</b>
            </div>
          ))}
        </section>

        <section className="card pad">
          <h2>پرفروش‌ترین محصولات</h2>
          {stats.top_products.length === 0 && <p className="muted">هنوز فروشی ثبت نشده است.</p>}
          {stats.top_products.map((p) => (
            <div key={p.name} className="meter-row wide">
              <span>{p.name}</span>
              <span className="meter"><i style={{ width: `${(p.quantity / maxTop) * 100}%` }} /></span>
              <b>{fa(p.quantity)} عدد</b>
            </div>
          ))}
        </section>

        <section className="card pad">
          <div className="row">
            <h2>موجودی رو به اتمام</h2>
            <button className="link" onClick={() => goTo('products')}>مدیریت محصولات</button>
          </div>
          {stats.low_stock.length === 0 && <p className="muted">همه‌ی محصولات موجودی کافی دارند.</p>}
          {stats.low_stock.map((p) => (
            <div key={p.id} className="list-row">
              <span>{p.name}</span>
              <b className={p.stock < 1 ? 'danger' : 'warn'}>{p.stock < 1 ? 'ناموجود' : `${fa(p.stock)} عدد`}</b>
            </div>
          ))}
        </section>

        <section className="card pad span-2">
          <div className="row">
            <h2>آخرین سفارش‌ها</h2>
            <button className="link" onClick={() => goTo('orders')}>همه‌ی سفارش‌ها</button>
          </div>
          {stats.latest_orders.length === 0 && <p className="muted">هنوز سفارشی ثبت نشده است.</p>}
          {stats.latest_orders.map((o) => (
            <div key={o.id} className="list-row">
              <span>سفارش #{fa(o.id)} — {o.user?.name}</span>
              <span className="muted">{new Date(o.created_at).toLocaleDateString('fa-IR')}</span>
              <span className={`pill st-${o.status}`}>{STATUS_LABELS[o.status] || o.status}</span>
              <b>{toman(o.total)}</b>
            </div>
          ))}
        </section>
      </div>
    </>
  )
}

const TABS = [
  ['dashboard', 'داشبورد', 'store'],
  ['products', 'محصولات', 'box'],
  ['categories', 'دسته‌بندی‌ها', 'menu'],
  ['orders', 'سفارش‌ها', 'cart'],
  ['users', 'کاربران', 'user'],
  ['locations', 'استان و شهرستان', 'truck'],
]

export default function Admin() {
  const { user } = useShop()
  const [tab, setTab] = useState('dashboard')
  const [categories, setCategories] = useState([])
  const [error, setError] = useState('')

  const loadCategories = useCallback(
    () => api.get('/categories').then(({ data }) => setCategories(data)).catch((e) => setError(errorMessage(e))),
    [],
  )
  useEffect(() => { loadCategories() }, [loadCategories])

  const goTo = (key) => {
    setError('')
    setTab(key)
  }

  return (
    <div className="admin">
      <aside className="admin-side">
        <div className="admin-side-inner">
        <div className="admin-user">
          <span className="admin-avatar"><Icon name="user" size={22} /></span>
          <div>
            <strong>{user?.name}</strong>
            <span>مدیر فروشگاه</span>
          </div>
        </div>
        <nav>
          {TABS.map(([key, label, icon]) => (
            <button key={key} className={tab === key ? 'active' : ''} onClick={() => goTo(key)}>
              <Icon name={icon} size={20} /> {label}
            </button>
          ))}
        </nav>
        </div>
      </aside>

      <div className="admin-main">
        <h1>{TABS.find(([key]) => key === tab)[1]}</h1>
        {error && <p className="error">{error}</p>}
        {/* key باعث می‌شود با عوض شدن بخش، انیمیشن ورود دوباره اجرا شود */}
        <div key={tab} className="page">
          {tab === 'dashboard' && <Dashboard onError={setError} goTo={goTo} />}
          {tab === 'products' && <ProductsTab categories={categories} onError={setError} />}
          {tab === 'categories' && <CategoriesTab categories={categories} reload={loadCategories} onError={setError} />}
          {tab === 'orders' && <OrdersTab onError={setError} />}
          {tab === 'users' && <UsersTab onError={setError} />}
          {tab === 'locations' && <LocationsTab onError={setError} />}
        </div>
      </div>
    </div>
  )
}
