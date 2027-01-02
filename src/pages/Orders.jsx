import { useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import api, { STATUS_LABELS, errorMessage, toman } from '../api.js'
import Icon from '../components/Icons.jsx'
import { ErrorModal, useConfirm } from '../components/Modal.jsx'
import { Stagger } from '../components/Reveal.jsx'
import { useShop } from '../store.jsx'
import { downloadInvoice } from '../utils/invoice.js'

export function OrderCard({ order, children, onInvoice, invoiceBusy }) {
  return (
    <div className="card pad order">
      <div className="row">
        <strong>سفارش شماره‌ی {order.id.toLocaleString('fa-IR')}</strong>
        <span className={`status status-${order.status}`}>{STATUS_LABELS[order.status]}</span>
      </div>
      <p className="muted small">
        {new Date(order.created_at).toLocaleDateString('fa-IR')} — {order.recipient}، {order.province}،{' '}
        {order.city}، {order.address}
      </p>
      {order.items.map((item) => (
        <div key={item.id} className="row">
          <span>{item.product_name} × {item.quantity.toLocaleString('fa-IR')}</span>
          <span>{toman(item.price * item.quantity)}</span>
        </div>
      ))}
      <div className="row total">
        <strong>جمع کل</strong>
        <strong>{toman(order.total)}</strong>
      </div>
      {order.ref_id && <p className="muted small">شماره‌ی پیگیری پرداخت: <span dir="ltr">{order.ref_id}</span></p>}
      {['paid', 'processing', 'shipped', 'delivered'].includes(order.status) && (
        <div className="order-actions">
          <button className="btn btn-ghost" disabled={invoiceBusy} onClick={() => onInvoice(order)}><Icon name="download" size={18} />{invoiceBusy ? 'در حال آماده‌سازی…' : 'دریافت فاکتور PDF'}</button>
        </div>
      )}
      {children}
    </div>
  )
}

export default function Orders() {
  const { state } = useLocation()
  const { toast, logout } = useShop()
  const [orders, setOrders] = useState(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(null)
  const [invoiceBusy, setInvoiceBusy] = useState(null)
  const [confirm, confirmModal] = useConfirm()

  useEffect(() => {
    api.get('/orders').then(({ data }) => setOrders(data)).catch((e) => setError(errorMessage(e)))
  }, [])

  const pay = async (order) => {
    setBusy(order.id)
    try {
      const { data } = await api.post(`/orders/${order.id}/pay`)
      window.location.href = data.url
    } catch (e) {
      toast(errorMessage(e), 'error')
      setBusy(null)
    }
  }

  const invoice = async (order) => {
    setInvoiceBusy(order.id)
    try {
      await downloadInvoice(order.id)
    } catch (e) {
      toast(e.message || errorMessage(e), 'error')
    } finally {
      setInvoiceBusy(null)
    }
  }

  const cancel = async (order) => {
    const accepted = await confirm({
      title: 'لغو سفارش',
      text: `آیا از لغو سفارش شماره‌ی ${order.id.toLocaleString('fa-IR')} اطمینان دارید؟`,
      note: 'در صورت تأیید، این سفارش لغو خواهد شد و امکان ادامه‌ی پرداخت آن وجود ندارد.',
      icon: 'alert',
      confirmText: 'بله، لغو شود',
    })
    if (!accepted) return
    setBusy(order.id)
    try {
      const { data } = await api.post(`/orders/${order.id}/cancel`)
      setOrders(orders.map((o) => (o.id === data.id ? data : o)))
      toast('سفارش لغو شد')
    } catch (e) {
      toast(errorMessage(e), 'error')
    } finally {
      setBusy(null)
    }
  }

  return (
    <>
      {confirmModal}
      <div className="title-row">
        <h1>سفارش‌های من</h1>
        <button className="btn btn-ghost" onClick={logout}><Icon name="logout" size={19} />خروج از حساب</button>
      </div>
      {state?.placed && <p className="success">سفارش شما ثبت شد و منتظر پرداخت است.</p>}
      <ErrorModal text={error} />
      {orders === null && !error && <div className="splash"><span className="spinner" /></div>}
      {orders?.length === 0 && <p className="muted">هنوز سفارشی ثبت نکرده‌اید.</p>}
      {orders?.length > 0 && <Stagger>{orders.map((order) => (
        <OrderCard key={order.id} order={order} onInvoice={invoice} invoiceBusy={invoiceBusy === order.id}>
          {order.status === 'pending_payment' && (
            <div className="order-actions">
              <button className="btn" disabled={busy === order.id} onClick={() => pay(order)}>پرداخت</button>
              <button className="btn btn-danger" disabled={busy === order.id} onClick={() => cancel(order)}>
                لغو سفارش
              </button>
            </div>
          )}
        </OrderCard>
      ))}</Stagger>}
    </>
  )
}
