import { Link, useSearchParams } from 'react-router-dom'
import { useState } from 'react'
import Icon from '../components/Icons.jsx'
import { downloadInvoice } from '../utils/invoice.js'

// این صفحه فقط نتیجه‌ای را که سرور بعد از تأیید درگاه فرستاده نشان می‌دهد؛
// وضعیت واقعی سفارش همیشه همان چیزی است که در «سفارش‌های من» دیده می‌شود.
export default function PaymentResult() {
  const [params] = useSearchParams()
  const success = params.get('status') === 'success'
  const pending = params.get('status') === 'pending'
  const order = params.get('order')
  const ref = params.get('ref')
  const [invoiceBusy, setInvoiceBusy] = useState(false)

  const invoice = async () => {
    setInvoiceBusy(true)
    try {
      await downloadInvoice(order)
    } catch (error) {
      window.alert(error.response?.data?.message || error.message || 'دریافت فاکتور انجام نشد.')
    } finally {
      setInvoiceBusy(false)
    }
  }

  return (
    <div className={`panel result ${success ? 'ok' : 'bad'}`}>
      <span className="result-icon"><Icon name={success ? 'check' : 'shield'} size={40} /></span>
      <h1>{success ? 'پرداخت با موفقیت انجام شد' : pending ? 'پرداخت در حال بررسی است' : 'پرداخت انجام نشد'}</h1>
      {success ? (
        <p>
          سفارش شماره‌ی {Number(order).toLocaleString('fa-IR')} پرداخت شد و در حال آماده‌سازی است.
          {ref && <><br />شماره‌ی پیگیری: <strong dir="ltr">{ref}</strong></>}
        </p>
      ) : pending ? (
        <p>پاسخ نهایی درگاه هنوز دریافت نشده است. وضعیت سفارش را در بخش سفارش‌های من بررسی کنید و فعلاً پرداخت را دوباره انجام ندهید.</p>
      ) : (
        <p>
          پرداخت ناموفق بود یا از آن انصراف دادید. اگر مبلغی از حساب شما کم شده باشد، بانک آن را
          برمی‌گرداند. سفارش شما محفوظ است و می‌توانید دوباره پرداخت کنید.
        </p>
      )}
      {success && order && <button type="button" className="btn btn-lg" onClick={invoice} disabled={invoiceBusy}>{invoiceBusy ? 'در حال آماده‌سازی…' : 'دریافت فاکتور PDF'}</button>}
      <Link to="/orders" className="btn btn-lg">{success || pending ? 'مشاهده‌ی سفارش‌ها' : 'بازگشت به سفارش‌ها و پرداخت دوباره'}</Link>
    </div>
  )
}
