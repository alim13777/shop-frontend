import { Link } from 'react-router-dom'



function Page({ title, children }) {
  return <article className="mn-content-page"><nav className="mn-breadcrumb"><Link to="/">خانه</Link><span>/</span><strong>{title}</strong></nav><h1>{title}</h1>{children}</article>
}

function Branches() {
  return <Page title="راه‌های ارتباط با ما"><div className="mn-branch-grid">
    <section className="mn-info-card"><h2>پشتیبانی سفارش‌ها</h2><p>برای پیگیری سفارش، دریافت راهنمای خرید یا پرسش درباره محصولات با پشتیبانی فروشگاه در ارتباط باشید.</p><Link className="mn-text-link" to="/contact">ارتباط با پشتیبانی</Link></section>
    <section className="mn-info-card"><h2>همکاری با هنرمندان</h2><p>از هنرمندان مستقل، استادکاران و کارگاه‌های تولید صنایع دستی برای معرفی و عرضه آثارشان دعوت می‌کنیم.</p><Link className="mn-text-link" to="/partnership">اطلاعات همکاری</Link></section>
  </div></Page>
}

function About() {
  return <Page title="درباره فروشگاه صنایع دستی"><div className="mn-prose">
    <p>ما مجموعه‌ای از دست‌آفریده‌ها و آثار صنایع دستی را گرد هم آورده‌ایم؛ آثاری که حاصل ذوق، مهارت و تجربه هنرمندان ایرانی هستند.</p>
    <p>هر محصول، بخشی از فرهنگ و هنر بومی را در خود دارد و با دقت در انتخاب مواد و جزئیات به دست شما می‌رسد.</p>
    <p>صنایع دستی تنها یک کالا نیست؛ روایتی از فرهنگ، هویت و هنر دست است.</p>
    <h2>هنر، ریشه در اصالت دارد</h2><p>باور ما این است که هر دست‌آفریده، بخشی از فرهنگ و ذوق سازنده‌اش را در خود حفظ می‌کند.</p>
    <blockquote>ما تلاش می‌کنیم هنرهای اصیل ایرانی را در قالبی امروزی و کاربردی معرفی کنیم و پلی میان هنرمندان و دوستداران هنر دست باشیم.</blockquote>
    <p className="mn-signature">هنرمندان و استادکاران ایرانی</p>
  </div></Page>
}

function Support() {
  return <Page title="پشتیبانی"><div className="mn-prose"><p>همراهان همیشگی فروشگاه صنایع دستی؛ لطفا در صورت داشتن هرگونه سوال، پیشنهاد و انتقاد و یا درخواست پشتیبانی از طریق بخش پشتیبانی سایت با ما در ارتباط باشید.</p><p>همچنین می‌توانید از راه‌های ارتباطی درج‌شده در بخش پشتیبانی سایت با ما در ارتباط باشید.</p><div className="mn-contact-actions"><Link to="/orders">پیگیری سفارش‌ها</Link><Link to="/products">مشاهده محصولات</Link></div><h2>شرایط تعویض و مرجوع</h2><p>مرجوع و یا تعویض کالا فقط درصورتی که اشتباه از سمت مجموعه فروشگاه باشد با شرایط زیر امکان‌پذیر است:</p><ul><li>محصول استفاده نشده باشد.</li><li>محصول هیچ‌گونه آسیب، استفاده یا تغییر وضعیت ندهد.</li><li>محصول همراه با بسته‌بندی و متعلقات اولیه بازگردانده شود.</li><li>درخواست بررسی آسیب یا مغایرت را پس از دریافت سفارش، در اولین فرصت به پشتیبانی اعلام کنید.</li><li>شرایط بازگشت هر سفارش با توجه به نوع اثر و وضعیت آن بررسی می‌شود؛ پیش از ارسال درخواست، با پشتیبانی هماهنگ کنید.</li></ul></div></Page>
}

function Terms() {
  return <Page title="شرایط و قوانین خرید از فروشگاه"><div className="mn-prose"><p>همراهان همیشگی فروشگاه صنایع دستی؛ مرجوع و یا تعویض کالا فقط و فقط درصورت اشتباه از مجموعه فروشگاه با شرایط زیر امکان‌پذیر است:</p><ol><li>محصول استفاده نشده باشد.</li><li>اثر استفاده نشده و بدون آسیب باشد.</li><li>بسته‌بندی و متعلقات اولیه حفظ شده باشد.</li><li>در صورت مشاهده آسیب یا مغایرت، موضوع را پس از دریافت سفارش در اولین فرصت به پشتیبانی اطلاع دهید.</li><li>بررسی بازگشت آثار سفارشی یا شخصی‌سازی‌شده نیازمند هماهنگی با پشتیبانی است.</li></ol><p><strong>برای آثار سفارشی و شخصی‌سازی‌شده، پیش از ثبت سفارش جزئیات را بررسی کنید.</strong></p><p>پیشاپیش از همکاری شما متشکریم.</p></div></Page>
}

function Club() {
  return <Page title="باشگاه مشتریان"><div className="mn-prose"><h2>اینجا برای شما، کلی پیشنهاد ویژه و چیزهای جذاب داریم!</h2><p>باشگاه مشتریان فضایی برای همراهان و دوستداران هنرهای دست‌ساز است. با عضویت در این باشگاه خریدهای آنلاین و حضوری شما در یک پروفایل جمع می‌شود و پیشنهادهای ویژه و شخصی‌سازی‌شده دریافت می‌کنید.</p><a className="mn-primary-link" href="/club" target="_blank" rel="noreferrer">ورود / عضویت در باشگاه مشتریان</a><h2>مزایای عضویت در باشگاه مشتریان</h2><ul><li><strong>کدهای تخفیف و شارژ حساب مخصوص اعضا:</strong> دسترسی به کدهای تخفیف ویژه، شارژ حساب مناسبتی و هدیه‌های اختصاصی.</li><li><strong>هدیه ویژه تولد:</strong> پیشنهادهای ویژه در ماه تولد اعضا.</li><li><strong>مشاهده سابقه خرید و امتیازها:</strong> خریدهای آنلاین و حضوری، امتیازها و هدیه‌ها در پروفایل قابل مشاهده‌اند.</li></ul><h2>چطور عضو بشی؟</h2><p>برای عضویت آنلاین از لینک ورود و عضویت در باشگاه استفاده کنید. امکان عضویت حضوری در شعب فروشگاه نیز وجود دارد.</p><h2>سوالات متداول</h2><details><summary>عضویت در باشگاه مشتریان هزینه دارد؟</summary><p>خیر، عضویت کاملاً رایگان است.</p></details><details><summary>کدهای تخفیف و هدیه‌ها چطور ارسال می‌شود؟</summary><p>از طریق راه‌های ارتباطی ثبت‌شده در حساب کاربری اطلاع‌رسانی می‌شود.</p></details><details><summary>سابقه خریدهای حضوری هم ثبت می‌شود؟</summary><p>بله، با اعلام شماره موبایل هنگام خرید، خرید حضوری به پروفایل اضافه می‌شود.</p></details><details><summary>چطور امتیاز جمع می‌کنم؟</summary><p>با هر خرید آنلاین یا حضوری به‌طور خودکار امتیاز دریافت می‌کنید.</p></details></div></Page>
}

function Careers() {
  const roles = ['بسته‌بندی و آماده‌سازی آثار','مدیریت انبار','پشتیبانی و خدمات مشتریان','منابع انسانی','مدیر فروش و سفارش‌ها','امور حسابداری و مالی','آی تی','سفیر (پیک موتوری)','عکاس محصولات هنری','کارشناس فروش صنایع دستی','تولید محتوای فرهنگی و هنری','کارشناس ارتباط با هنرمندان','طراح و پژوهشگر صنایع دستی']
  return <Page title="فرم استخدام در مجموعه فروشگاه صنایع دستی"><div className="mn-prose"><p>در صورت تمایل برای همکاری با مجموعه فروشگاه صنایع دستی، لطفا اطلاعات زیر را با دقت تکمیل نمایید.</p></div><form className="mn-form" onSubmit={e=>e.preventDefault()}><fieldset><legend>زمینه همکاری موردنظر *</legend><div className="mn-check-grid">{roles.map(role=><label key={role}><input type="checkbox"/>{role}</label>)}</div></fieldset><fieldset><legend>مشخصات فردی</legend><div className="mn-form-grid">{[['نام','text'],['نام خانوادگی','text'],['تاریخ تولد','text'],['شماره تلفن همراه','tel'],['وضعیت تأهل','text'],['آخرین مدرک تحصیلی','text'],['آدرس محل سکونت','text'],['حقوق درخواستی (تومان)','number']].map(([label,type])=><label key={label}>{label} *<input required type={type}/></label>)}<label className="mn-span-2">شرح سوابق کاری<textarea rows="5"/></label><label className="mn-span-2">توضیحات بیشتر<textarea rows="4"/></label></div></fieldset><p className="mn-form-note">فرم در این نسخه نمایشی است؛ اتصال ارسال درخواست به سرویس بک‌اند هنوز انجام نشده است.</p><button className="mn-primary-link" type="button" disabled>ارسال درخواست</button></form></Page>
}

function Partnership() {
  return <Page title="همکاری با هنرمندان و کارگاه‌های صنایع دستی"><form className="mn-form" onSubmit={e=>e.preventDefault()}><div className="mn-form-grid">{[['نام','text'],['نام خانوادگی','text'],['نام تولیدی','text'],['تلفن','tel'],['شهر','text'],['خیابان','text']].map(([label,type])=><label key={label}>{label} *<input type={type} required/></label>)}<label>سابقه همکاری<select defaultValue=""><option value="" disabled>انتخاب کنید</option><option>کمتر از یک سال</option><option>۱ تا ۳ سال</option><option>بیش از ۳ سال</option></select></label><label className="mn-span-2">چه آثار یا محصولات دست‌سازی تولید می‌کنید؟<textarea rows="5"/></label></div><p className="mn-form-note">فرم در این نسخه نمایشی است؛ اتصال ارسال درخواست به سرویس بک‌اند هنوز انجام نشده است.</p><button className="mn-primary-link" type="button" disabled>ارسال اطلاعات</button></form></Page>
}

export default function ContentPages({ page }) {
  const pages = {
    about: <About/>, contact: <Support/>, branches: <Branches/>, careers: <Careers/>,
    partnership: <Partnership/>, terms: <Terms/>, club: <Club/>,
  }
  return pages[page] || <Page title="صفحه پیدا نشد"><Link to="/">بازگشت به خانه</Link></Page>
}
