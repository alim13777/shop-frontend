import { useState } from 'react'
import { Link } from 'react-router-dom'
import { errorMessage, toman } from '../api.js'
import { useShop } from '../store.jsx'

export default function Cart() {
  const { cart, updateCartItem, removeCartItem } = useShop()
  const [error, setError] = useState('')

  const run = async (action) => {
    setError('')
    try {
      await action()
    } catch (e) {
      setError(errorMessage(e))
    }
  }

  if (cart.items.length === 0) {
    return (
      <div className="center">
        <p className="muted">سبد خرید شما خالی است.</p>
        <Link to="/products" className="btn">رفتن به محصولات</Link>
      </div>
    )
  }

  return (
    <>
      <h1>سبد خرید</h1>
      {error && <p className="error">{error}</p>}
      <div className="card">
        <table className="table">
          <thead>
            <tr><th>محصول</th><th>قیمت واحد</th><th>تعداد</th><th>جمع</th><th></th></tr>
          </thead>
          <tbody>
            {cart.items.map((item) => (
              <tr key={item.id}>
                <td><Link to={`/products/${item.product.slug}`}>{item.product.name}</Link></td>
                <td>{toman(item.product.price)}</td>
                <td>
                  <div className="stepper">
                    <button
                      className="btn btn-ghost"
                      disabled={item.quantity >= item.product.stock}
                      onClick={() => run(() => updateCartItem(item.id, item.quantity + 1))}
                    >+</button>
                    <span>{item.quantity.toLocaleString('fa-IR')}</span>
                    <button
                      className="btn btn-ghost"
                      disabled={item.quantity <= 1}
                      onClick={() => run(() => updateCartItem(item.id, item.quantity - 1))}
                    >−</button>
                  </div>
                </td>
                <td>{toman(item.product.price * item.quantity)}</td>
                <td>
                  <button className="btn btn-danger" onClick={() => run(() => removeCartItem(item.id))}>
                    حذف
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="summary">
        <strong>جمع کل: {toman(cart.total)}</strong>
        <Link to="/checkout" className="btn">ادامه و ثبت سفارش</Link>
      </div>
    </>
  )
}
