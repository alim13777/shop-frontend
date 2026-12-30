import { Link } from 'react-router-dom'
import credits from '../data/photoCredits.js'

export default function Credits() {
  return (
    <>
      <h1 className="page-title">منبع عکس‌ها</h1>
      <p className="muted">
        عکس‌های نمونه‌ی محصولات از ویکی‌انبار (Wikimedia Commons) با مجوز آزاد گرفته و برای نمایش کوچک شده‌اند.
      </p>
      <div className="card">
        <table className="table">
          <thead>
            <tr><th>محصول</th><th>عکاس</th><th>مجوز</th><th>فایل اصلی</th></tr>
          </thead>
          <tbody>
            {credits.map((c) => (
              <tr key={c.slug}>
                <td><Link to={`/products/${c.slug}`}>{c.slug}</Link></td>
                <td dir="auto">{c.author}</td>
                <td dir="ltr">{c.license}</td>
                <td><a href={c.url} target="_blank" rel="noreferrer">مشاهده در ویکی‌انبار</a></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  )
}
