import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import api, { errorMessage } from '../api.js'
import Icon from '../components/Icons.jsx'
import { ErrorModal } from '../components/Modal.jsx'
import ProductCard, { ProductSkeletons } from '../components/ProductCard.jsx'

const SORTS = [['', 'جدیدترین'], ['price_asc', 'ارزان‌ترین'], ['price_desc', 'گران‌ترین']]

export default function Products({ categories = [] }) {
  const [params, setParams] = useSearchParams()
  const [result, setResult] = useState(null)
  const [error, setError] = useState('')
  const category = params.get('category') || ''
  const sort = params.get('sort') || ''
  const query = params.get('q') || ''
  const title = categories.find(c => c.slug === category)?.name || (query ? `نتایج جستجو برای «${query}»` : 'فروشگاه صنایع دستی')

  useEffect(() => {
    setError('')
    setResult(null)
    api.get('/products', { params: Object.fromEntries(params) })
      .then(({ data }) => setResult(data))
      .catch(e => setError(errorMessage(e)))
  }, [params])

  const setFilter = (key, value) => {
    const next = new URLSearchParams(params)
    value ? next.set(key, value) : next.delete(key)
    if (key !== 'page') next.delete('page')
    setParams(next)
  }

  return <main className="mn-catalog-page">
    <nav className="mn-catalog-breadcrumb"><Link to="/">خانه</Link><span>/</span><Link to="/shop">فروشگاه</Link>{category && <><span>/</span><strong>{title}</strong></>}</nav>
    <header className="mn-catalog-heading">
      <div><span className="mn-eyebrow">HANDMADE COLLECTION</span><h1>{title}</h1><p>{result ? `${Number(result.total || 0).toLocaleString('fa-IR')} محصول` : 'مجموعه آثار دست‌ساز و صنایع دستی'}</p></div>
      <label className="mn-sort-control"><span>مرتب‌سازی</span><select value={sort} onChange={e => setFilter('sort', e.target.value)}>{SORTS.map(([value,label])=><option value={value} key={value}>{label}</option>)}</select></label>
    </header>
    <div className="mn-catalog-layout">
      <aside className="mn-catalog-sidebar">
        <div className="mn-filter-heading"><strong>دسته‌بندی محصولات</strong><button onClick={()=>{setFilter('category','');setFilter('q','')}}>حذف فیلتر</button></div>
        <button className={!category?'active':''} onClick={()=>setFilter('category','')}>همه محصولات</button>
        {categories.map(c=><button key={c.id} className={category===c.slug?'active':''} onClick={()=>setFilter('category',c.slug)}>{c.name}<small>{Number(c.products_count||0).toLocaleString('fa-IR')}</small></button>)}
        <div className="mn-filter-note"><span>راهنمای خرید</span><p>هر اثر با دقت و هنر دست ساخته شده است؛ جزئیات و تصاویر آن را در صفحه محصول ببینید.</p></div>
      </aside>
      <section className="mn-catalog-results">
        <div className="mn-catalog-toolbar"><span>{title}</span><span>{result ? `نمایش ${result.data.length.toLocaleString('fa-IR')} از ${result.total.toLocaleString('fa-IR')}` : 'در حال دریافت محصولات…'}</span></div>
        {query && <button className="mn-query-chip" onClick={()=>setFilter('q','')}>جستجو: {query} <Icon name="close" size={13}/></button>}
        <ErrorModal text={error}/>
        {result?.data.length===0 && <div className="empty"><Icon name="search" size={42}/><p>محصولی با این مشخصات پیدا نشد.</p></div>}
        <div className="mn-product-grid">{result ? result.data.map((p,i)=><ProductCard key={p.id} product={p} index={i}/>) : !error && <ProductSkeletons count={12}/>}</div>
        {result?.last_page>1 && <nav className="mn-catalog-pagination"><button disabled={result.current_page<=1} onClick={()=>setFilter('page',String(result.current_page-1))}>صفحه قبل</button><span>صفحه {result.current_page.toLocaleString('fa-IR')} از {result.last_page.toLocaleString('fa-IR')}</span><button disabled={result.current_page>=result.last_page} onClick={()=>setFilter('page',String(result.current_page+1))}>صفحه بعد</button></nav>}
      </section>
    </div>
  </main>
}
