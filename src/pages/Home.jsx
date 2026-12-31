import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api, { errorMessage } from '../api.js'
import Icon, { categoryIcon } from '../components/Icons.jsx'
import ProductCard, { ProductSkeletons } from '../components/ProductCard.jsx'
import { ErrorModal } from '../components/Modal.jsx'

const FAQS = [
  ['آیا محصولات واقعاً دست‌ساز هستند؟', 'محصولات این فروشگاه با تمرکز بر هنر و ساخت دست‌ساز معرفی می‌شوند. جزئیات هر اثر را در صفحه همان محصول بخوانید.'],
  ['چطور سفارش خود را ثبت کنم؟', 'محصول موردنظر را انتخاب کنید، به سبد خرید بیفزایید و مراحل ثبت سفارش را ادامه دهید.'],
  ['چطور وضعیت سفارش را ببینم؟', 'پس از ورود به حساب کاربری، از بخش سفارش‌های من می‌توانید سفارش‌های ثبت‌شده را بررسی کنید.'],
  ['اگر درباره یک محصول سؤال داشته باشم چه کنم؟', 'از راه‌های ارتباطی فروشگاه برای دریافت راهنمایی درباره محصول و سفارش استفاده کنید.'],
]

function SectionTitle({ eyebrow, title, to = '/products', action = 'مشاهده همه' }) {
  return <div className="hx-section-title"><div><span>{eyebrow}</span><h2>{title}</h2></div><Link to={to}>{action}<Icon name="arrow" size={16} /></Link></div>
}

function CategoryCard({ category, index }) {
  return <Link to={`/products?category=${category.slug}`} className={`hx-category hx-category-${index % 3}`}>
    <span className="hx-category-photo">{category.image_url ? <img src={category.image_url} alt="" loading="lazy" /> : <Icon name={categoryIcon(category.slug)} size={32} />}</span>
    <strong>{category.name}</strong>
    <small>{Number(category.products_count || 0).toLocaleString('fa-IR')} محصول</small>
  </Link>
}

function PromoCard({ category, eyebrow, title, index }) {
  if (!category?.image_url) return null
  return <Link to={`/products?category=${category.slug}`} className={`hx-promo hx-promo-${index}`}>
    <img src={category.image_url} alt="" loading="lazy" />
    <span className="hx-promo-shade" />
    <span className="hx-promo-copy"><small>{eyebrow}</small><strong>{title || category.name}</strong><i>مشاهده مجموعه <Icon name="arrow" size={15} /></i></span>
  </Link>
}

export default function Home({ categories = [] }) {
  const [products, setProducts] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    api.get('/products').then(({ data }) => setProducts(data.data || [])).catch((e) => setError(errorMessage(e)))
  }, [])

  const pictured = categories.filter((item) => item.image_url)
  const hero = pictured[0] || categories[0]
  const categorySet = categories.slice(0, 6)
  const seasonal = pictured.slice(0, 5)
  const promotions = pictured.slice(1, 4)
  const featuredProducts = products?.slice(0, 4) || []
  const moreProducts = products?.slice(4, 8) || []

  return <div className="handmade-home handix-home">
    <section className="hx-hero" aria-label="معرفی فروشگاه">
      {hero?.image_url && <img className="hx-hero-image" src={hero.image_url} alt="" />}
      <div className="hx-hero-overlay" />
      <div className="hx-hero-copy">
        <span className="hx-sale-label">منتخبِ هنر دست</span>
        <span className="hx-sale-number">50<small>%</small></span>
        <span className="hx-sale-caption">زیباییِ اصیل، برای خانه‌ی شما</span>
        <span className="hx-hero-kicker">مجموعه‌ای از آثار هنرمندان ایرانی</span>
        <h1>زیباییِ هنر دست را<br /><em>به خانه بیاورید</em></h1>
        <p>از سفال و سرامیک تا بافته‌ها و آثار تزئینی؛ هر انتخاب، قصه‌ای از ذوق و ظرافت است.</p>
        <Link to="/products" className="hx-button">مشاهده فروشگاه <Icon name="arrow" size={17} /></Link>
      </div>
      <div className="hx-hero-index">HANDMADE · AUTHENTIC · TIMELESS</div>
    </section>

    <section className="hx-section hx-categories">
      <SectionTitle eyebrow="انتخاب بر اساس سلیقه شما" title="دسته‌بندی آثار دست‌ساز" />
      <div className="hx-category-grid">{categorySet.map((category, index) => <CategoryCard key={category.id} category={category} index={index} />)}</div>
    </section>

    {promotions.length > 0 && <section className="hx-promo-grid hx-section">
      <PromoCard category={promotions[0]} eyebrow="برای لحظه‌های خاص" title={promotions[0]?.name} index={0} />
      <PromoCard category={promotions[1]} eyebrow="ساخته‌شده با ظرافت" title={promotions[1]?.name} index={1} />
    </section>}

    <section className="hx-section hx-products">
      <SectionTitle eyebrow="انتخاب‌های محبوب" title="آثار منتخب فروشگاه" />
      <div className="grid hx-product-grid">{products ? featuredProducts.map((product) => <ProductCard key={product.id} product={product} />) : !error && <ProductSkeletons count={4} />}</div>
      {error && <ErrorModal text={error} />}
    </section>

    {seasonal.length > 0 && <section className="hx-seasonal hx-section">
      <SectionTitle eyebrow="الهام‌گرفته از هنر و طبیعت" title="مجموعه‌هایی برای هر فضا" />
      <div className="hx-seasonal-grid">{seasonal.map((category, index) => <Link to={`/products?category=${category.slug}`} key={category.id} className={`hx-seasonal-card hx-seasonal-${index}`}>
        <img src={category.image_url} alt="" loading="lazy" /><span /><strong>{category.name}</strong><i>کشف مجموعه <Icon name="arrow" size={15} /></i>
      </Link>)}</div>
    </section>}

    <section className="hx-editorial-band">
      <div className="hx-editorial-image">{hero?.image_url && <img src={hero.image_url} alt="" loading="lazy" />}</div>
      <div className="hx-editorial-copy"><span>از دل هنر، برای زندگی</span><h2>هر اثر، امضای<br /><em>دستان یک هنرمند</em></h2><p>صنایع دستی فقط یک وسیله نیست؛ بخشی از فرهنگ، خاطره و هویتی است که می‌تواند در زندگی امروز ما جاری باشد.</p><Link to="/products" className="hx-outline-button">دیدن همه آثار <Icon name="arrow" size={16} /></Link></div>
    </section>

    <section className="hx-section hx-products">
      <SectionTitle eyebrow="تازه برای شما" title="تازه‌ترین محصولات" />
      <div className="grid hx-product-grid">{products ? moreProducts.map((product) => <ProductCard key={product.id} product={product} />) : !error && <ProductSkeletons count={4} />}</div>
      <div className="hx-center"><Link to="/products" className="hx-button hx-button-dark">مشاهده همه محصولات <Icon name="arrow" size={16} /></Link></div>
    </section>

    <section className="hx-trust-strip">
      <div><Icon name="shield" size={26} /><strong>توجه به اصالت</strong><small>معرفی شفاف آثار</small></div>
      <div><Icon name="box" size={26} /><strong>بسته‌بندی ایمن</strong><small>مراقبت از سفارش</small></div>
      <div><Icon name="wallet" size={26} /><strong>پرداخت امن</strong><small>فرآیند خرید مطمئن</small></div>
      <div><Icon name="headset" size={26} /><strong>پشتیبانی مشتریان</strong><small>همراه شما در خرید</small></div>
    </section>

    <section className="hx-section hx-faq">
      <div className="hx-faq-heading"><span>راهنمای خرید</span><h2>پاسخ پرسش‌های<br /><em>شما</em></h2><p>برای تجربه خریدی ساده‌تر، پاسخ چند پرسش رایج را آماده کرده‌ایم.</p><Link to="/products">شروع خرید <Icon name="arrow" size={16} /></Link></div>
      <div className="hx-faq-list">{FAQS.map(([question, answer], index) => <details key={question} open={index === 0}><summary>{question}<b>+</b></summary><p>{answer}</p></details>)}</div>
    </section>

    <section className="hx-bottom-cta"><span>HANDMADE WITH CARE</span><h2>زیبایی در جزئیات زندگی است.</h2><p>مجموعه آثار را ببینید و انتخابی ماندگار داشته باشید.</p><Link to="/products" className="hx-button">ورود به فروشگاه <Icon name="arrow" size={16} /></Link></section>
  </div>
}
