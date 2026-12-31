import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api, { errorMessage } from '../api.js'
import Icon, { categoryIcon } from '../components/Icons.jsx'
import ProductCard, { ProductSkeletons } from '../components/ProductCard.jsx'
import { ErrorModal } from '../components/Modal.jsx'

const PROCESS = [
  ['01', 'انتخاب اثر', 'از میان دسته‌بندی‌ها و آثار هنرمندان، محصول دلخواهتان را پیدا کنید.'],
  ['02', 'ثبت سفارش', 'جزئیات محصول و مبلغ سفارش را بررسی و خریدتان را ثبت کنید.'],
  ['03', 'آماده‌سازی و ارسال', 'سفارش برای بسته‌بندی و ارسال آماده می‌شود.'],
]

const FAQS = [
  ['چطور محصول موردنظرم را پیدا کنم؟', 'از دسته‌بندی‌ها یا جستجوی بالای سایت استفاده کنید. در صفحه هر محصول می‌توانید تصاویر، توضیحات و قیمت را ببینید.'],
  ['چطور سفارشم را پیگیری کنم؟', 'پس از ورود به حساب کاربری، از بخش «سفارش‌های من» وضعیت سفارش را مشاهده کنید.'],
  ['چه روش‌هایی برای پرداخت وجود دارد؟', 'پرداخت سفارش از طریق درگاه اینترنتی فعال فروشگاه انجام می‌شود.'],
  ['آیا محصولات موجودی مشخصی دارند؟', 'وضعیت موجودی هر محصول در کارت و صفحه جزئیات آن نمایش داده می‌شود و ممکن است با ثبت سفارش تغییر کند.'],
]

function SectionHeading({ eyebrow, title, to = '/products', action = 'مشاهده همه آثار' }) {
  return (
    <div className="hm-section-heading">
      <div><span className="hm-eyebrow">{eyebrow}</span><h2>{title}</h2></div>
      <Link to={to} className="hm-text-link">{action}<Icon name="arrow" size={16} /></Link>
    </div>
  )
}

function CategoryTile({ category, index }) {
  return (
    <Link to={`/products?category=${category.slug}`} className={`hm-category hm-category-${index % 4}`}>
      <span className="hm-category-image">
        {category.image_url ? <img src={category.image_url} alt="" loading="lazy" /> : <Icon name={categoryIcon(category.slug)} size={38} />}
      </span>
      <span className="hm-category-copy"><strong>{category.name}</strong><small>{Number(category.products_count || 0).toLocaleString('fa-IR')} اثر</small></span>
      <span className="hm-category-arrow"><Icon name="arrow" size={16} /></span>
    </Link>
  )
}

export default function Home({ categories = [] }) {
  const [latest, setLatest] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    api.get('/products')
      .then(({ data }) => setLatest(data.data))
      .catch((e) => setError(errorMessage(e)))
  }, [])

  const heroCategory = categories.find((c) => c.image_url) || categories[0]
  const featured = categories.filter((c) => c.image_url).slice(0, 3)
  const storyCategory = categories.find((c) => c.image_url && c.id !== heroCategory?.id) || heroCategory

  return (
    <div className="handmade-home">
      <div className="hm-announcement"><span>هنر دست، روایت اصالت</span><span>هر اثر، داستانی از دستان هنرمند</span></div>

      <section className="hm-hero" aria-label="معرفی فروشگاه">
        {heroCategory?.image_url && <img className="hm-hero-image" src={heroCategory.image_url} alt="" />}
        <div className="hm-hero-shade" />
        <div className="hm-hero-content">
          <span className="hm-kicker"><i /> هنرِ ماندگار، انتخابی از دل فرهنگ</span>
          <h1>زیباییِ <em>دست‌ساز</em><br />برای زندگیِ امروز</h1>
          <p>از دل هنر و فرهنگ ایرانی، آثاری برای خانه و لحظه‌های خاص شما.</p>
          <div className="hm-hero-actions">
            <Link to="/products" className="hm-button hm-button-light">کشف مجموعه آثار <Icon name="arrow" size={17} /></Link>
            <span className="hm-hero-note">اصالت در جزئیات معنا پیدا می‌کند</span>
          </div>
        </div>
        <div className="hm-hero-index"><span>۰۱</span><i /> <span>۰۳</span></div>
      </section>

      <section className="hm-categories hm-section">
        <SectionHeading eyebrow="گشت‌وگذار در هنر ایرانی" title="دسته‌بندی‌های محبوب" />
        <div className="hm-category-grid">
          {categories.map((category, index) => <CategoryTile key={category.id} category={category} index={index} />)}
        </div>
      </section>

      {featured.length > 0 && <section className="hm-featured hm-section">
        <SectionHeading eyebrow="منتخبِ هنر دست" title="مجموعه‌هایی برای کشف" />
        <div className="hm-feature-grid">
          {featured.map((category, index) => (
            <Link to={`/products?category=${category.slug}`} className={`hm-feature hm-feature-${index}`} key={category.id}>
              <img src={category.image_url} alt="" loading="lazy" />
              <span className="hm-feature-overlay" />
              <span className="hm-feature-label"><small>مجموعه شماره {String(index + 1).padStart(2, '0')}</small><strong>{category.name}</strong><i>مشاهده مجموعه <Icon name="arrow" size={15} /></i></span>
            </Link>
          ))}
        </div>
      </section>}

      <section className="hm-process hm-section">
        <div className="hm-process-intro"><span className="hm-eyebrow">از انتخاب تا رسیدن به خانه</span><h2>خریدی ساده،<br /><em>تجربه‌ای ماندگار</em></h2><p>اثر دلخواهتان را پیدا کنید و با چند قدم ساده سفارش خود را ثبت کنید.</p></div>
        <div className="hm-process-steps">{PROCESS.map(([number, title, detail]) => <article className="hm-process-step" key={number}><span>{number}</span><h3>{title}</h3><p>{detail}</p></article>)}</div>
      </section>

      {storyCategory?.image_url && <section className="hm-story">
        <div className="hm-story-image"><img src={storyCategory.image_url} alt="" loading="lazy" /></div>
        <div className="hm-story-copy"><span className="hm-eyebrow">فراتر از یک محصول</span><h2>هنر دست،<br /><em>میراثی برای فردا</em></h2><p>هر نقش و بافت، حاصل دقت، تجربه و ذوقی است که در گذر زمان شکل گرفته. با انتخاب صنایع دستی، زیباییِ این هنر را به زندگی روزمره نزدیک‌تر کنید.</p><Link to={`/products?category=${storyCategory.slug}`} className="hm-button hm-button-dark">دیدن آثار این مجموعه <Icon name="arrow" size={17} /></Link></div>
      </section>}

      <section className="hm-latest hm-section">
        <SectionHeading eyebrow="تازه‌رسیده‌ها" title="تازه‌ترین آثار فروشگاه" />
        <div className="grid hm-product-grid">
          {latest ? latest.slice(0, 8).map((product) => <ProductCard key={product.id} product={product} />) : !error && <ProductSkeletons count={8} />}
        </div>
        {error && <ErrorModal text={error} />}
        <div className="hm-all-products"><Link to="/products" className="hm-button hm-button-dark">مشاهده تمام محصولات <Icon name="arrow" size={17} /></Link></div>
      </section>

      <section className="hm-values">
        <div><Icon name="shield" size={25} /><strong>اصالت آثار</strong><span>توجه به هویت و اصالت هنر دست</span></div>
        <div><Icon name="box" size={25} /><strong>بسته‌بندی ایمن</strong><span>مراقبت از اثر تا رسیدن به مقصد</span></div>
        <div><Icon name="wallet" size={25} /><strong>پرداخت امن</strong><span>پرداخت اینترنتی سفارش</span></div>
        <div><Icon name="headset" size={25} /><strong>همراهی با شما</strong><span>پشتیبانی در مسیر خرید</span></div>
      </section>

      <section className="hm-faq hm-section">
        <div className="hm-faq-intro"><span className="hm-eyebrow">پاسخ پرسش‌های شما</span><h2>سؤالات<br /><em>پرتکرار</em></h2><p>اگر درباره خرید یا سفارش پرسشی دارید، شاید پاسخ آن را اینجا پیدا کنید.</p><Link to="/products" className="hm-text-link">شروع خرید <Icon name="arrow" size={16} /></Link></div>
        <div className="hm-faq-list">{FAQS.map(([question, answer], index) => <details key={question} open={index === 0}><summary><span>{question}</span><b>+</b></summary><p>{answer}</p></details>)}</div>
      </section>

      <section className="hm-closing"><span className="hm-eyebrow">انتخابی از جنس هنر</span><h2>یک اثر خاص، برای یک گوشه خاص.</h2><p>مجموعه آثار دست‌ساز را ببینید و چیزی را انتخاب کنید که با سلیقه شما حرف می‌زند.</p><Link to="/products" className="hm-button hm-button-light">ورود به فروشگاه <Icon name="arrow" size={17} /></Link></section>
    </div>
  )
}
