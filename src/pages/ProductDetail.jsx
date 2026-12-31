import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import api, { errorMessage } from '../api.js'
import Icon from '../components/Icons.jsx'
import { AddToCart, Price } from '../components/ProductCard.jsx'
import { ErrorModal } from '../components/Modal.jsx'
import Lightbox from '../components/Lightbox.jsx'

export default function ProductDetail() {
  const { slug } = useParams()
  const [product,setProduct]=useState(null)
  const [error,setError]=useState('')
  const [quantity,setQuantity]=useState(1)
  const [photo,setPhoto]=useState(0)
  const [lightbox,setLightbox]=useState(false)

  useEffect(()=>{
    setProduct(null);setError('');setQuantity(1);setPhoto(0);setLightbox(false)
    api.get(`/products/${encodeURIComponent(slug)}`)
      .then(({data})=>setProduct(data))
      .catch(e=>setError(e.response?.status===404?'این محصول در دسترس نیست.':errorMessage(e)))
  },[slug])

  if(error)return <main className="mn-product-error"><ErrorModal text={error}/><p>محصول موردنظر پیدا نشد.</p><Link to="/shop">بازگشت به فروشگاه</Link></main>
  if(!product)return <div className="splash"><span className="spinner"/></div>

  const gallery=[product.image_url,...(product.images||[]).map(image=>image.url)].filter(Boolean)
  const inStock=Number(product.stock)>0
  return <main className="mn-product-page">
    <nav className="mn-product-breadcrumb"><Link to="/">خانه</Link><span>/</span><Link to="/shop">فروشگاه</Link><span>/</span><Link to={`/product-category/${product.category?.slug||''}`}>{product.category?.name||'محصولات'}</Link><span>/</span><strong>{product.name}</strong></nav>
    <div className="mn-product-detail">
      <section className="mn-product-gallery">
        <div className="mn-product-main-image">
          {gallery.length ? <button onClick={()=>setLightbox(true)} aria-label="بزرگ‌نمایی تصویر"><img src={gallery[photo]} alt={product.name}/><span><Icon name="search" size={16}/> بزرگ‌نمایی تصویر</span></button> : <div className="mn-product-no-image">MONAIE</div>}
        </div>
        {gallery.length>1 && <div className="mn-product-thumbnails">{gallery.map((url,i)=><button key={url} className={photo===i?'active':''} onClick={()=>setPhoto(i)}><img src={url} alt={`${product.name} - تصویر ${i+1}`}/></button>)}</div>}
      </section>
      {lightbox && <Lightbox images={gallery} index={photo} onIndex={setPhoto} onClose={()=>setLightbox(false)} alt={product.name}/>}
      <section className="mn-product-information">
        <span className="mn-eyebrow">HANDMADE COLLECTION</span>
        <h1>{product.name}</h1>
        <div className="mn-product-category">{product.category?.name||'هنر دست'}</div>
        <div className="mn-product-price"><Price value={product.price} big/></div>
        <div className={`mn-product-stock ${inStock?'available':'unavailable'}`}><i/>{inStock?'موجود در فروشگاه':'در حال حاضر ناموجود'}</div>
        <div className="mn-product-divider"/>
        <div className="mn-product-description"><h2>توضیحات محصول</h2><p>{product.description||'برای دریافت اطلاعات بیشتر درباره این محصول با پشتیبانی هنرمند در ارتباط باشید.'}</p></div>
        <div className="mn-product-quantity"><span>تعداد</span><div><button onClick={()=>setQuantity(q=>Math.max(1,q-1))} disabled={quantity<=1}>−</button><strong>{quantity.toLocaleString('fa-IR')}</strong><button onClick={()=>setQuantity(q=>Math.min(Number(product.stock)||1,q+1))} disabled={!inStock||quantity>=Number(product.stock)}>+</button></div></div>
        <AddToCart product={product} quantity={quantity}/>
        <div className="mn-product-service"><div><Icon name="truck" size={18}/><span>ارسال به سراسر ایران</span></div><div><Icon name="shield" size={18}/><span>پشتیبانی و راهنمای خرید</span></div></div>
        <Link className="mn-product-support" to="/contact">برای آشنایی با داستان و شیوه ساخت این اثر با ما در ارتباط باشید</Link>
      </section>
    </div>
    <section className="mn-product-extra"><h2>جزئیات محصول</h2><div><span>نام اثر</span><strong>{product.name}</strong></div><div><span>دسته‌بندی</span><strong>{product.category?.name||'—'}</strong></div><div><span>وضعیت موجودی</span><strong>{inStock?'موجود':'ناموجود'}</strong></div></section>
  </main>
}
