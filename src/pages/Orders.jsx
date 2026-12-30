import { useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import api, { STATUS_LABELS, errorMessage, toman } from '../api.js'

export function OrderCard({ order, children }) {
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
      {children}
    </div>
  )
}

export default function Orders() {
  const { state } = useLocation()
  const [orders, setOrders] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    api.get('/orders').then(({ data }) => setOrders(data)).catch((e) => setError(errorMessage(e)))
  }, [])

  return (
    <>
      <h1>سفارش‌های من</h1>
      {state?.placed && <p className="success">سفارش شما ثبت شد.</p>}
      {error && <p className="error">{error}</p>}
      {orders === null && !error && <p className="muted">در حال بارگذاری…</p>}
      {orders?.length === 0 && <p className="muted">هنوز سفارشی ثبت نکرده‌اید.</p>}
      {orders?.map((order) => <OrderCard key={order.id} order={order} />)}
    </>
  )
}
