import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import api, { errorMessage, toman } from '../api.js'
import { ErrorModal } from '../components/Modal.jsx'
import { useShop } from '../store.jsx'

const EMPTY = { title: '', recipient: '', phone: '', province: '', city: '', address: '', postal_code: '' }
const FIELDS = [
  ['title', 'عنوان آدرس (مثلاً خانه)'],
  ['recipient', 'نام گیرنده'],
  ['phone', 'شماره تماس'],
  ['province', 'استان'],
  ['city', 'شهرستان'],
  ['postal_code', 'کد پستی'],
  ['address', 'نشانی کامل'],
]

export default function Checkout() {
  const { cart, loadCart, toast } = useShop()
  const navigate = useNavigate()
  const [addresses, setAddresses] = useState(null)
  const [provinces, setProvinces] = useState({})

  useEffect(() => {
    api.get('/provinces').then(({ data }) => setProvinces(data)).catch(() => {})
  }, [])
  const [selected, setSelected] = useState(null)
  const [form, setForm] = useState(EMPTY)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    api
      .get('/addresses')
      .then(({ data }) => {
        setAddresses(data)
        setSelected(data[0]?.id ?? null)
      })
      .catch((e) => setError(errorMessage(e)))
  }, [])

  const addAddress = async (e) => {
    e.preventDefault()
    setError('')
    try {
      const { data } = await api.post('/addresses', form)
      setAddresses([data, ...addresses])
      setSelected(data.id)
      setForm(EMPTY)
    } catch (err) {
      setError(errorMessage(err))
    }
  }

  const placeOrder = async () => {
    setBusy(true)
    setError('')
    let order
    try {
      order = (await api.post('/orders', { address_id: selected })).data
      await loadCart()
    } catch (err) {
      setError(errorMessage(err))
      setBusy(false)
      return
    }

    // سفارش ثبت شده است؛ اگر درگاه در دسترس نبود، پرداخت از صفحه‌ی سفارش‌ها قابل تکرار است.
    try {
      const { data } = await api.post(`/orders/${order.id}/pay`)
      window.location.href = data.url
    } catch (err) {
      toast(errorMessage(err), 'error')
      navigate('/orders', { state: { placed: true } })
    }
  }

  if (cart.items.length === 0) {
    return (
      <main className="mn-checkout-page"><div className="center">
        <p className="muted">سبد خرید شما خالی است.</p>
        <Link to="/products" className="btn">رفتن به محصولات</Link>
      </div></main>
    )
  }

  return (
    <main className="mn-checkout-page">
      <div className="mn-account-heading"><span className="mn-eyebrow">MONAIE FASHION</span><h1>تسویه حساب</h1></div>
      <ErrorModal text={error} />
      <div className="two-col">
        <section className="card pad">
          <h2>آدرس تحویل</h2>
          {addresses === null && <p className="muted">در حال بارگذاری…</p>}
          {addresses?.map((a) => (
            <label key={a.id} className="radio">
              <input type="radio" checked={selected === a.id} onChange={() => setSelected(a.id)} />
              <span>
                <strong>{a.title}</strong> — {a.recipient}، {a.province}، {a.city}، {a.address}
                <span className="muted"> (کد پستی {a.postal_code}، تلفن {a.phone})</span>
              </span>
            </label>
          ))}

          <h3>افزودن آدرس جدید</h3>
          <form className="form" onSubmit={addAddress}>
            {FIELDS.map(([key, label]) => (
              <label key={key}>
                {label}
                {key === 'province' ? (
                  // با عوض شدن استان، شهرستان قبلی دیگر معتبر نیست و خالی می‌شود.
                  <select required value={form.province} onChange={(e) => setForm({ ...form, province: e.target.value, city: '' })}>
                    <option value="">انتخاب استان</option>
                    {Object.keys(provinces).map((name) => <option key={name}>{name}</option>)}
                  </select>
                ) : key === 'city' ? (
                  <select required disabled={!form.province} value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })}>
                    <option value="">{form.province ? 'انتخاب شهرستان' : 'اول استان را انتخاب کنید'}</option>
                    {(provinces[form.province] || []).map((name) => <option key={name}>{name}</option>)}
                  </select>
                ) : (
                  <input
                    required
                    value={form[key]}
                    onChange={(e) => setForm({ ...form, [key]: e.target.value })}
                  />
                )}
              </label>
            ))}
            <button className="btn btn-ghost">ذخیره‌ی آدرس</button>
          </form>
        </section>

        <aside className="card pad">
          <h2>خلاصه‌ی سفارش</h2>
          {cart.items.map((item) => (
            <div key={item.id} className="row">
              <span>{item.product.name} × {item.quantity.toLocaleString('fa-IR')}</span>
              <span>{toman(item.product.price * item.quantity)}</span>
            </div>
          ))}
          <div className="row total">
            <strong>مبلغ قابل پرداخت</strong>
            <strong>{toman(cart.total)}</strong>
          </div>
          <p className="muted small">
            با زدن دکمه‌ی زیر سفارش ثبت می‌شود و به درگاه پرداخت زرین‌پال منتقل می‌شوید.
          </p>
          <button className="btn btn-lg block" disabled={!selected || busy} onClick={placeOrder}>
            {busy ? 'در حال انتقال به درگاه…' : 'ثبت سفارش و پرداخت'}
          </button>
        </aside>
      </div>
    </main>
  )
}
