import { useCallback, useEffect, useState } from 'react'
import api, { STATUS_LABELS, errorMessage, toman } from '../api.js'
import { useShop } from '../store.jsx'
import Icon from '../components/Icons.jsx'
import Reveal from '../components/Reveal.jsx'
import DataTable from '../components/DataTable.jsx'
import ImagePicker from '../components/ImagePicker.jsx'
import Modal, { ErrorModal, useConfirm } from '../components/Modal.jsx'
import { OrderCard } from './Orders.jsx'

const EMPTY_PRODUCT = { id: null, name: '', category_id: '', price: '', stock: '', description: '', is_active: true, is_launch_featured: false, launch_at: '' }

const toLocalDateTime = (value) => {
  if (!value) return ''
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ''
  const pad = (n) => String(n).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`
}
const EMPTY_CATEGORY = { id: null, name: '', slug: '' }
const EMPTY_USER = { id: null, name: '', phone: '', is_admin: false }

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

// دکمه‌ی «افزودن» بالای جدول‌ها
const AddButton = ({ children, onClick }) => (
  <button type="button" className="btn" onClick={onClick}><Icon name="plus" size={18} /> {children}</button>
)

// پایین هر فرمِ داخل مودال: پیام خطا و دکمه‌های انصراف و ذخیره
const FormFooter = ({ error, busy, submitText, onCancel }) => (
  <>
    <ErrorModal text={error} />
    <div className="modal-actions">
      <button type="button" className="btn btn-ghost" onClick={onCancel}>انصراف</button>
      <button className="btn" disabled={busy}>{busy ? 'در حال ذخیره…' : submitText}</button>
    </div>
  </>
)

// وضعیت مشترک فرم‌های مودالی: form تهی یعنی مودال بسته است.
function useModalForm() {
  const [form, setForm] = useState(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const open = (values) => { setError(''); setForm(values) }
  const close = useCallback(() => setForm(null), [])
  // کار ذخیره را اجرا می‌کند؛ اگر خطا داد، پیام داخل همان مودال می‌ماند و مودال بسته نمی‌شود.
  const submit = async (action) => {
    setError('')
    setBusy(true)
    try {
      await action()
      setForm(null)
      return true
    } catch (err) {
      setError(errorMessage(err))
      return false
    } finally {
      setBusy(false)
    }
  }

  return { form, setForm, error, setError, busy, open, close, submit }
}

function ProductsTab({ categories, onError }) {
  const { toast } = useShop()
  const [products, setProducts] = useState(null)
  const modal = useModalForm()
  const { form, setForm } = modal
  const [files, setFiles] = useState([]) // عکس‌های تازه که هنوز ذخیره نشده‌اند
  const [cover, setCover] = useState('current') // کلید عکسی که «عکس اصلی» علامت خورده
  const [confirm, confirmModal] = useConfirm()

  const load = useCallback(
    () => api.get('/admin/products').then(({ data }) => setProducts(data)).catch((e) => onError(errorMessage(e))),
    [onError],
  )
  useEffect(() => { load() }, [load])

  const open = (product) => {
    setFiles([])
    setCover('current')
    modal.open({ ...EMPTY_PRODUCT, ...product, launch_at: toLocalDateTime(product.launch_at) })
  }

  const save = async (e) => {
    e.preventDefault()
    const body = new FormData()
    for (const key of ['name', 'category_id', 'price', 'stock', 'description']) body.append(key, form[key] ?? '')
    body.append('is_active', form.is_active ? '1' : '0')
    body.append('is_launch_featured', form.is_launch_featured ? '1' : '0')
    body.append('launch_at', form.is_launch_featured && form.launch_at ? new Date(form.launch_at).toISOString() : '')
    for (const file of files) body.append('images[]', file)
    if (cover !== 'current') body.append('cover', cover)
    // PHP فایل را در درخواست PUT نمی‌خواند؛ برای ویرایش از POST با ‎_method استفاده می‌شود.
    if (form.id) body.append('_method', 'PUT')
    const saved = await modal.submit(() => api.post(form.id ? `/admin/products/${form.id}` : '/admin/products', body))
    if (saved) {
      toast(form.id ? 'تغییرات محصول ذخیره شد' : 'محصول اضافه شد')
      load()
    }
  }

  const remove = async (product) => {
    if (!(await confirm({ title: 'حذف محصول', text: `محصول «${product.name}» حذف شود؟`, note: 'عکس‌های آن هم حذف می‌شوند.' }))) return
    onError('')
    try {
      await api.delete(`/admin/products/${product.id}`)
      toast('محصول حذف شد')
      load()
    } catch (err) {
      onError(errorMessage(err))
    }
  }

  // عکس‌های ذخیره‌شده‌ی محصولی که در حال ویرایش است: اول عکس اصلی، بعد بقیه
  const savedImages = form
    ? [
        ...(form.image_url ? [{ key: 'current', url: form.image_url }] : []),
        ...(form.images ?? []).map((img) => ({ key: `image:${img.id}`, url: img.url, id: img.id })),
      ]
    : []

  // حذف یکی از عکس‌های ذخیره‌شده؛ بلافاصله روی سرور انجام می‌شود.
  const removeImage = async (item) => {
    if (!(await confirm({ title: 'حذف عکس', text: 'این عکس از محصول حذف شود؟' }))) return
    try {
      if (item.key === 'current') {
        // با حذف عکس اصلی، سرور اولین عکسِ دیگر را اصلی می‌کند.
        const { data } = await api.delete(`/admin/products/${form.id}/cover`)
        setForm((f) => f && { ...f, image_url: data.image_url, images: data.images })
        if (!cover.startsWith('new:')) setCover('current')
      } else {
        await api.delete(`/admin/product-images/${item.id}`)
        setForm((f) => f && { ...f, images: f.images.filter((i) => i.id !== item.id) })
        if (cover === item.key) setCover('current')
      }
      load()
    } catch (err) {
      modal.setError(errorMessage(err))
    }
  }

  const field = (key) => ({ value: form[key] ?? '', onChange: (e) => setForm({ ...form, [key]: e.target.value }) })

  return (
    <>
      <DataTable
        title="محصولات"
        rows={products ?? []}
        loading={!products}
        emptyText="هنوز محصولی ثبت نشده است"
        toolbar={<AddButton onClick={() => open(EMPTY_PRODUCT)}>محصول جدید</AddButton>}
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
          { label: 'ویرایش', icon: 'edit', tone: 'primary', onAction: open },
          { label: 'حذف', icon: 'trash', tone: 'danger', onAction: remove },
        ]}
      />

      {form && (
        <Modal title={form.id ? 'ویرایش محصول' : 'محصول جدید'} onClose={modal.close} size="lg">
          <form className="form form-grid" onSubmit={save}>
            <label className="span-2">نام<input required {...field('name')} /></label>
            <label>دسته
              <select required {...field('category_id')}>
                <option value="">انتخاب کنید</option>
                {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </label>
            <label className="radio align-end">
              <input type="checkbox" checked={form.is_active} onChange={(e) => setForm({ ...form, is_active: e.target.checked })} />
              <span>نمایش در فروشگاه</span>
            </label>
            <label className="radio align-end span-2">
              <input type="checkbox" checked={!!form.is_launch_featured} onChange={(e) => setForm({ ...form, is_launch_featured: e.target.checked })} />
              <span>نمایش در بخش «رونمایی محصولات جدید» صفحه اصلی</span>
            </label>
            {form.is_launch_featured && (
              <label className="span-2">زمان رونمایی
                <input required type="datetime-local" value={form.launch_at ?? ''} onChange={(e) => setForm({ ...form, launch_at: e.target.value })} />
                <small className="muted">با انتخاب این گزینه، محصول قبلی از بخش رونمایی خارج می‌شود.</small>
              </label>
            )}
            <label>قیمت (تومان)<input required type="number" min="0" dir="ltr" {...field('price')} /></label>
            <label>موجودی<input required type="number" min="0" dir="ltr" {...field('stock')} /></label>
            <label className="span-2">توضیحات<textarea rows="3" {...field('description')} /></label>
            <div className="span-2">
              <span className="field-label">عکس‌های محصول</span>
              <ImagePicker
                saved={savedImages}
                files={files}
                onFiles={setFiles}
                cover={cover}
                onCover={setCover}
                onRemoveSaved={removeImage}
                prepare={shrinkImage}
              />
            </div>
            <div className="span-2">
              <FormFooter error={modal.error} busy={modal.busy} submitText={form.id ? 'ذخیره‌ی تغییرات' : 'افزودن محصول'} onCancel={modal.close} />
            </div>
          </form>
        </Modal>
      )}
      {confirmModal}
    </>
  )
}

function CategoriesTab({ categories, reload, onError }) {
  const { toast } = useShop()
  const modal = useModalForm()
  const { form, setForm } = modal
  const [confirm, confirmModal] = useConfirm()

  const save = async (e) => {
    e.preventDefault()
    const body = { name: form.name, slug: form.slug }
    const saved = await modal.submit(() => (form.id ? api.put(`/admin/categories/${form.id}`, body) : api.post('/admin/categories', body)))
    if (saved) {
      toast(form.id ? 'تغییرات دسته ذخیره شد' : 'دسته اضافه شد')
      reload()
    }
  }

  const remove = async (c) => {
    if (!(await confirm({ title: 'حذف دسته', text: `دسته‌ی «${c.name}» حذف شود؟` }))) return
    onError('')
    try {
      await api.delete(`/admin/categories/${c.id}`)
      toast('دسته حذف شد')
      reload()
    } catch (err) {
      onError(errorMessage(err))
    }
  }

  return (
    <>
      <DataTable
        title="دسته‌بندی‌ها"
        rows={categories}
        emptyText="هنوز دسته‌ای ثبت نشده است"
        toolbar={<AddButton onClick={() => modal.open(EMPTY_CATEGORY)}>دسته‌ی جدید</AddButton>}
        columns={[
          { key: 'name', label: 'نام', sortable: true },
          { key: 'slug', label: 'نامک', sortable: true, ltr: true },
          { key: 'products_count', label: 'تعداد محصول', sortable: true, render: (c) => c.products_count.toLocaleString('fa-IR') },
        ]}
        rowActions={[
          { label: 'ویرایش', icon: 'edit', tone: 'primary', onAction: (c) => modal.open({ id: c.id, name: c.name, slug: c.slug }) },
          { label: 'حذف', icon: 'trash', tone: 'danger', onAction: remove },
        ]}
      />

      {form && (
        <Modal title={form.id ? 'ویرایش دسته' : 'دسته‌ی جدید'} onClose={modal.close}>
          <form className="form" onSubmit={save}>
            <label>نام<input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></label>
            <label>نامک (حروف کوچک انگلیسی، عدد و خط تیره)
              <input required dir="ltr" pattern="[a-z0-9\-]+" value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} />
            </label>
            <FormFooter error={modal.error} busy={modal.busy} submitText={form.id ? 'ذخیره‌ی تغییرات' : 'افزودن دسته'} onCancel={modal.close} />
          </form>
        </Modal>
      )}
      {confirmModal}
    </>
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
  const { toast } = useShop()
  const [provinces, setProvinces] = useState(null)
  const [openId, setOpenId] = useState(null) // استانی که فهرست شهرستان‌هایش باز است؛ null یعنی جدول استان‌ها
  // فرم مودال: { kind: 'province' | 'city', id (در ویرایش), name }
  const modal = useModalForm()
  const { form, setForm } = modal
  const [confirm, confirmModal] = useConfirm()
  const opened = provinces?.find((p) => p.id === openId) || null

  const load = useCallback(
    () => api.get('/admin/provinces').then(({ data }) => setProvinces(data)).catch((e) => onError(errorMessage(e))),
    [onError],
  )
  useEffect(() => { load() }, [load])

  const label = form?.kind === 'city' ? 'شهرستان' : 'استان'

  const save = async (e) => {
    e.preventDefault()
    const body = { name: form.name.trim() }
    const request = form.id
      ? () => api.put(form.kind === 'city' ? `/admin/cities/${form.id}` : `/admin/provinces/${form.id}`, body)
      : () => api.post(form.kind === 'city' ? `/admin/provinces/${opened.id}/cities` : '/admin/provinces', body)
    if (await modal.submit(request)) {
      toast(form.id ? `نام ${label} تغییر کرد` : `${label} اضافه شد`)
      load()
    }
  }

  const remove = async (kind, item) => {
    const isCity = kind === 'city'
    const ok = await confirm({
      title: isCity ? 'حذف شهرستان' : 'حذف استان',
      text: `${isCity ? 'شهرستان' : 'استان'} «${item.name}» حذف شود؟`,
      note: isCity ? null : `${item.cities.length.toLocaleString('fa-IR')} شهرستان این استان هم حذف می‌شود.`,
    })
    if (!ok) return
    onError('')
    try {
      await api.delete(isCity ? `/admin/cities/${item.id}` : `/admin/provinces/${item.id}`)
      toast(isCity ? 'شهرستان حذف شد' : 'استان حذف شد')
      load()
    } catch (err) {
      onError(errorMessage(err))
    }
  }

  const nameModal = form && (
    <Modal title={`${form.id ? 'ویرایش نام' : 'افزودن'} ${label}${form.kind === 'city' && opened ? ` (استان ${opened.name})` : ''}`} onClose={modal.close}>
      <form className="form" onSubmit={save}>
        <label>نام {label}
          <input required maxLength={100} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
        </label>
        <FormFooter error={modal.error} busy={modal.busy} submitText={form.id ? 'ذخیره‌ی تغییرات' : `افزودن ${label}`} onCancel={modal.close} />
      </form>
    </Modal>
  )

  if (opened) {
    return (
      <>
        <button type="button" className="back-link" onClick={() => { onError(''); setOpenId(null) }}>
          <Icon name="arrow" size={16} /> بازگشت به استان‌ها
        </button>
        <DataTable
          key={opened.id}
          title={`شهرستان‌های استان ${opened.name}`}
          rows={opened.cities}
          emptyText="هنوز شهرستانی ثبت نشده است"
          columns={[{ key: 'name', label: 'نام شهرستان', sortable: true }]}
          toolbar={<AddButton onClick={() => modal.open({ kind: 'city', id: null, name: '' })}>شهرستان جدید</AddButton>}
          rowActions={[
            { label: 'ویرایش', icon: 'edit', tone: 'primary', onAction: (c) => modal.open({ kind: 'city', id: c.id, name: c.name }) },
            { label: 'حذف', icon: 'trash', tone: 'danger', onAction: (c) => remove('city', c) },
          ]}
        />
        {nameModal}
        {confirmModal}
      </>
    )
  }

  return (
    <>
      <DataTable
        title="استان‌ها"
        rows={provinces ?? []}
        loading={!provinces}
        emptyText="هنوز استانی ثبت نشده است"
        columns={[
          {
            key: 'name', label: 'نام استان', sortable: true,
            render: (p) => <button type="button" className="link strong" onClick={() => { onError(''); setOpenId(p.id) }}>{p.name}</button>,
          },
          {
            key: 'cities', label: 'تعداد شهرستان', sortable: true, value: (p) => p.cities.length,
            render: (p) => p.cities.length.toLocaleString('fa-IR'),
          },
        ]}
        toolbar={<AddButton onClick={() => modal.open({ kind: 'province', id: null, name: '' })}>استان جدید</AddButton>}
        rowActions={[
          { label: 'فهرست شهرستان‌ها', icon: 'menu', onAction: (p) => { onError(''); setOpenId(p.id) } },
          { label: 'ویرایش', icon: 'edit', tone: 'primary', onAction: (p) => modal.open({ kind: 'province', id: p.id, name: p.name }) },
          { label: 'حذف', icon: 'trash', tone: 'danger', onAction: (p) => remove('province', p) },
        ]}
      />
      {nameModal}
      {confirmModal}
    </>
  )
}

function UsersTab({ onError }) {
  const { user: me, toast } = useShop()
  const [users, setUsers] = useState(null)
  const modal = useModalForm()
  const { form, setForm } = modal
  const [confirm, confirmModal] = useConfirm()

  const load = useCallback(
    () => api.get('/admin/users').then(({ data }) => setUsers(data)).catch((e) => onError(errorMessage(e))),
    [onError],
  )
  useEffect(() => { load() }, [load])

  const save = async (e) => {
    e.preventDefault()
    const body = { name: form.name, phone: form.phone, is_admin: form.is_admin }
    const saved = await modal.submit(() => (form.id ? api.put(`/admin/users/${form.id}`, body) : api.post('/admin/users', body)))
    if (saved) {
      toast(form.id ? 'تغییرات کاربر ذخیره شد' : 'کاربر جدید ساخته شد')
      load()
    }
  }

  const remove = async (u) => {
    if (!(await confirm({ title: 'حذف کاربر', text: `کاربر «${u.name}» حذف شود؟` }))) return
    onError('')
    try {
      await api.delete(`/admin/users/${u.id}`)
      toast('کاربر حذف شد')
      load()
    } catch (err) {
      onError(errorMessage(err))
    }
  }

  return (
    <>
      <DataTable
        title="کاربران"
        rows={users ?? []}
        loading={!users}
        emptyText="کاربری ثبت نشده است"
        toolbar={<AddButton onClick={() => modal.open(EMPTY_USER)}>کاربر جدید</AddButton>}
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
          { label: 'ویرایش', icon: 'edit', tone: 'primary', onAction: (u) => modal.open({ ...EMPTY_USER, id: u.id, name: u.name, phone: u.phone, is_admin: u.is_admin }) },
          { label: 'حذف', icon: 'trash', tone: 'danger', onAction: remove },
        ]}
      />

      {form && (
        <Modal title={form.id ? 'ویرایش کاربر' : 'کاربر جدید'} onClose={modal.close}>
          <form className="form" onSubmit={save}>
            <label>نام<input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></label>
            <label>شماره موبایل
              <input required type="tel" dir="ltr" placeholder="09xxxxxxxxx" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
            </label>
            <label className="radio">
              <input type="checkbox" checked={form.is_admin} onChange={(e) => setForm({ ...form, is_admin: e.target.checked })} />
              <span>دسترسی مدیریت</span>
            </label>
            <FormFooter error={modal.error} busy={modal.busy} submitText={form.id ? 'ذخیره‌ی تغییرات' : 'افزودن کاربر'} onCancel={modal.close} />
          </form>
        </Modal>
      )}
      {confirmModal}
    </>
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
        <ErrorModal text={error} />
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
