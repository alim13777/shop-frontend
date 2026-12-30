import { Link, useSearchParams } from 'react-router-dom'
import Icon from '../components/Icons.jsx'

// این صفحه فقط نتیجه‌ای را که سرور بعد از تأیید درگاه فرستاده نشان می‌دهد؛
// وضعیت واقعی سفارش همیشه همان چیزی است که در «سفارش‌های من» دیده می‌شود.
export default function PaymentResult() {
  const [params] = useSearchParams()
  const success = params.get('status') === 'success'
  const order = params.get('order')
  const ref = params.get('ref')

  return (
    <div className={`panel result ${success ? 'ok' : 'bad'}`}>
      <span className="result-icon"><Icon name={success ? 'check' : 'shield'} size={40} /></span>
      <h1>{success ? 'پرداخت با موفقیت انجام شد' : 'پرداخت انجام نشد'}</h1>
      {success ? (
        <p>
          سفارش شماره‌ی {Number(order).toLocaleString('fa-IR')} پرداخت شد و در حال آماده‌سازی است.
          {ref && <><br />شماره‌ی پیگیری: <strong dir="ltr">{ref}</strong></>}
        </p>
      ) : (
        <p>
          پرداخت ناموفق بود یا از آن انصراف دادید. اگر مبلغی از حساب شما کم شده باشد، بانک آن را
          برمی‌گرداند. سفارش شما محفوظ است و می‌توانید دوباره پرداخت کنید.
        </p>
      )}
      <Link to="/orders" className="btn btn-lg">{success ? 'مشاهده‌ی سفارش‌ها' : 'بازگشت به سفارش‌ها و پرداخت دوباره'}</Link>
    </div>
  )
}
