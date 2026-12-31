import { Link } from 'react-router-dom'
import { errorMessage } from '../api.js'
import Icon from '../components/Icons.jsx'
import { Price, ProductImage } from '../components/ProductCard.jsx'
import { useShop } from '../store.jsx'

export function EmptyCart() {
  return (
    <main className="mn-cart-page"><div className="mn-account-heading"><span className="mn-eyebrow">MONAIE FASHION</span><h1>سبد خرید</h1></div><div className="empty mn-empty-cart">
      <Icon name="cart" size={52} />
      <p>سبد خرید شما خالی است.</p>
      <Link to="/products" className="btn">رفتن به محصولات</Link>
    </div></main>
  )
}

export default function Cart() {
  const { cart, updateCartItem, removeCartItem, toast } = useShop()

  const run = async (action) => {
    try {
      await action()
    } catch (e) {
      toast(errorMessage(e), 'error')
    }
  }

  if (cart.items.length === 0) return <EmptyCart />

  return (
    <main className="mn-cart-page">
      <div className="mn-account-heading"><span className="mn-eyebrow">MONAIE FASHION</span><h1>سبد خرید <span className="count">{cart.count.toLocaleString('fa-IR')} کالا</span></h1></div>
      <div className="two-col">
        <div className="panel cart-list">
          {cart.items.map((item) => (
            <div key={item.id} className="cart-row">
              <Link to={`/products/${item.product.slug}`} className="cart-thumb">
                <ProductImage product={item.product} iconSize={36} />
              </Link>
              <div className="cart-info">
                <Link to={`/products/${item.product.slug}`}>{item.product.name}</Link>
                <span className="muted small">قیمت واحد: {Number(item.product.price).toLocaleString('fa-IR')} تومان</span>
              </div>
              <div className="stepper">
                <button
                  disabled={item.quantity >= item.product.stock}
                  onClick={() => run(() => updateCartItem(item.id, item.quantity + 1))}
                  aria-label="بیشتر"
                ><Icon name="plus" size={16} /></button>
                <span>{item.quantity.toLocaleString('fa-IR')}</span>
                {item.quantity > 1 ? (
                  <button onClick={() => run(() => updateCartItem(item.id, item.quantity - 1))} aria-label="کمتر">
                    <Icon name="minus" size={16} />
                  </button>
                ) : (
                  <button className="danger" onClick={() => run(() => removeCartItem(item.id))} aria-label="حذف">
                    <Icon name="trash" size={16} />
                  </button>
                )}
              </div>
              <Price value={item.product.price * item.quantity} />
            </div>
          ))}
        </div>

        <aside className="panel pad sticky">
          <div className="row"><span className="muted">تعداد کالا</span><span>{cart.count.toLocaleString('fa-IR')}</span></div>
          <div className="row"><span className="muted">هزینه‌ی ارسال</span><span>رایگان</span></div>
          <div className="row total"><strong>جمع سبد خرید</strong><Price value={cart.total} /></div>
          <Link to="/checkout" className="btn btn-lg block">ادامه و ثبت سفارش</Link>
        </aside>
      </div>
    </main>
  )
}
