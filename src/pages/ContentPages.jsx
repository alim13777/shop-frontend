import { Link } from 'react-router-dom'

const branches = [
  { title: 'شعبه 1', address: 'تهران – سعادت آباد، بالاتر از میدان بهرود، مجتمع تجاری دیدار، طبقه 1، واحد 201', phones: ['02126744817', '09919394007'], map: 'https://maps.google.com/?q=مجتمع+تجاری+دیدار+سعادت+آباد' },
  { title: 'شعبه 2', address: 'تهران – اندرزگو، مرکز خرید سانا، طبقه G2، واحد 21', phones: ['02121004728', '09919394008'], map: 'https://maps.google.com/?q=سانا+سنتر+اندرزگو' },
]

function Page({ title, children }) {
  return <article className="mn-content-page"><nav className="mn-breadcrumb"><Link to="/">خانه</Link><span>/</span><strong>{title}</strong></nav><h1>{title}</h1>{children}</article>
}

function Branches() {
  return <Page title="لیست شعب مونایی فشن"><div className="mn-branch-grid">{branches.map((branch) => <section className="mn-info-card" key={branch.title}><h2>{branch.title}</h2><p>{branch.address}</p>{branch.phones.map(phone => <a key={phone} href={`tel:${phone}`} dir="ltr">{phone}</a>)}<a className="mn-text-link" href={branch.map} target="_blank" rel="noreferrer">مسیریابی در نقشه</a></section>)}</div></Page>
}

function About() {
  return <Page title="درباره برند مونایی"><div className="mn-prose">
    <p>در دنیایی که مد به‌سرعت تغییر می‌کند، مونایی با الهام از زیبایی، سادگی و اصالت شکل گرفت تا سبک خاصی از پوشش را برای زنان امروزی بازتعریف کند.</p>
    <p>این برند از سال ۱۳۹۸، با ایده‌پردازی و نگاه خاص مونا کاکاوند شکل گرفت. طراحی‌ها و فضای بصری مونایی بازتابی از لایف‌استایل و نگاه هنری اوست.</p>
    <p>مونایی فقط یک برند لباس نیست؛ بلکه روایتی از ظرافت، قدرت و اعتماد به نفس زنانه است. هر طراحی با عشق و توجه به جزئیات خلق می‌شود تا نه فقط لباسی برای پوشیدن، بلکه حسی برای زندگی کردن باشد.</p>
    <h2>بهترین خودت باش</h2><p>شعار ما در مونایی «بهترین خودت باش»، صرفاً یک جمله نیست؛ بلکه فلسفه‌ای‌ست که در تمام طراحی‌ها، انتخاب متریال و سبک ارائه‌مان جریان دارد.</p>
    <blockquote>در دنیا، جریان اصلی مد توسط برندهای بزرگ تعیین می‌شود. برندهای فست‌فشن این ترندها را برای استفاده‌ی روزمره بازطراحی و تولید می‌کنند. مونایی نیز با اقتباس خلاقانه از ترندهای بین‌المللی، طراحی متناسب با بازار ایران و تولید داخلی، تلاش می‌کند سبک روز را با کیفیت مناسب و قیمت قابل‌دسترس ارائه کند.</blockquote>
    <p className="mn-signature">مونا کاکاوند</p>
  </div></Page>
}

function Support() {
  return <Page title="پشتیبانی"><div className="mn-prose"><p>همراهان همیشگی برند مونایی؛ لطفا در صورت داشتن هرگونه سوال، پیشنهاد و انتقاد و یا درخواست پشتیبانی از طریق واتس‌اپ با ما در ارتباط باشید.</p><p>همچنین می‌توانید در روزهای کاری از ساعت ۱۰ لغایت ۱۷ از طریق تماس تلفنی با ما در ارتباط باشید.</p><div className="mn-contact-actions"><a href="https://wa.me/989919394005" target="_blank" rel="noreferrer">پشتیبانی واتس‌اپ 09919394005</a><a href="tel:02126744718" dir="ltr">02126744718</a></div><h2>شرایط تعویض و مرجوع</h2><p>مرجوع و یا تعویض کالا فقط درصورتی که اشتباه از سمت مجموعه مونایی باشد با شرایط زیر امکان‌پذیر است:</p><ul><li>محصول استفاده نشده باشد.</li><li>محصول هیچ‌گونه بوی عطر، بدن و… ندهد.</li><li>اتیکت به محصول متصل باشد.</li><li>درخواست مرجوعی سفارش تهران حداکثر تا ۷۲ ساعت کاری و شهرستان تا یک هفته کاری پس از ثبت سفارش اعلام شود.</li><li>محصولات خریداری‌شده در فروش ویژه و محصولات لاین لیمیتد قابل تعویض و مرجوع نیستند.</li></ul></div></Page>
}

function Terms() {
  return <Page title="شرایط و قوانین خرید از مونایی"><div className="mn-prose"><p>همراهان همیشگی برند مونایی؛ مرجوع و یا تعویض کالا فقط و فقط درصورت اشتباه از مجموعه مونایی با شرایط زیر امکان‌پذیر است:</p><ol><li>محصول استفاده نشده باشد.</li><li>محصول هیچ‌گونه بوی ادکلن، بدن و… ندهد.</li><li>اتیکت به محصول متصل باشد.</li><li>مدت‌زمان درخواست مرجوعی و تعویض برای سفارشات تهران حداکثر ۷۲ ساعت کاری و برای شهرستان یک هفته کاری پس از ثبت سفارش است.</li><li>محصولات خریداری‌شده در فروش ویژه به هیچ عنوان تعویضی و مرجوعی ندارند.</li></ol><p><strong>محصولات لاین لیمیتد به هیچ عنوان تعویض و مرجوع ندارند.</strong></p><p>پیشاپیش از همکاری شما متشکریم.</p></div></Page>
}

function Club() {
  return <Page title="مونایی کلاب"><div className="mn-prose"><h2>اینجا برای شما، کلی پیشنهاد ویژه و چیزهای جذاب داریم!</h2><p>مونایی کلاب یک باشگاه مشتریان اختصاصی است. با عضویت در این باشگاه خریدهای آنلاین و حضوری شما در یک پروفایل جمع می‌شود و پیشنهادهای ویژه و شخصی‌سازی‌شده دریافت می‌کنید.</p><a className="mn-primary-link" href="https://club.monaiefashion.com" target="_blank" rel="noreferrer">ورود / عضویت در باشگاه</a><h2>مزایای عضویت در مونایی کلاب</h2><ul><li><strong>کدهای تخفیف و شارژ حساب مخصوص اعضا:</strong> دسترسی به کدهای تخفیف ویژه، شارژ حساب مناسبتی و هدیه‌های اختصاصی.</li><li><strong>هدیه ویژه تولد:</strong> پیشنهادهای ویژه در ماه تولد اعضا.</li><li><strong>مشاهده سابقه خرید و امتیازها:</strong> خریدهای آنلاین و حضوری، امتیازها و هدیه‌ها در پروفایل قابل مشاهده‌اند.</li></ul><h2>چطور عضو بشی؟</h2><p>برای عضویت آنلاین از لینک ورود و عضویت در باشگاه استفاده کنید. امکان عضویت حضوری در شعب مونایی نیز وجود دارد.</p><h2>سوالات متداول</h2><details><summary>عضویت در مونایی کلاب هزینه دارد؟</summary><p>خیر، عضویت کاملاً رایگان است.</p></details><details><summary>کدهای تخفیف و هدیه‌ها چطور ارسال می‌شود؟</summary><p>از طریق پیامک یا داخل پروفایل کاربری اطلاع‌رسانی می‌شود.</p></details><details><summary>سابقه خریدهای حضوری هم ثبت می‌شود؟</summary><p>بله، با اعلام شماره موبایل هنگام خرید، خرید حضوری به پروفایل اضافه می‌شود.</p></details><details><summary>چطور امتیاز جمع می‌کنم؟</summary><p>با هر خرید آنلاین یا حضوری به‌طور خودکار امتیاز دریافت می‌کنید.</p></details></div></Page>
}

function Careers() {
  const roles = ['بسته بندی','انباردار','پشتیبانی و خدمات مشتریان','منابع انسانی','مدیر فروشگاه','امور حسابداری و مالی','آی تی','سفیر (پیک موتوری)','عکاس','فروشنده و صندوقدار','تولید محتوا','باریستا و ویتر','استایلیست و مدل عکاسی']
  return <Page title="فرم استخدام در مجموعه مونایی فشن"><div className="mn-prose"><p>در صورت تمایل برای همکاری با مجموعه مونایی فشن، لطفا اطلاعات زیر را با دقت تکمیل نمایید.</p></div><form className="mn-form" onSubmit={e=>e.preventDefault()}><fieldset><legend>فرصت‌های شغلی موردنظر *</legend><div className="mn-check-grid">{roles.map(role=><label key={role}><input type="checkbox"/>{role}</label>)}</div></fieldset><fieldset><legend>مشخصات فردی</legend><div className="mn-form-grid">{[['نام','text'],['نام خانوادگی','text'],['تاریخ تولد','text'],['شماره تلفن همراه','tel'],['وضعیت تأهل','text'],['آخرین مدرک تحصیلی','text'],['آدرس محل سکونت','text'],['حقوق درخواستی (تومان)','number']].map(([label,type])=><label key={label}>{label} *<input required type={type}/></label>)}<label className="mn-span-2">شرح سوابق کاری<textarea rows="5"/></label><label className="mn-span-2">توضیحات بیشتر<textarea rows="4"/></label></div></fieldset><p className="mn-form-note">فرم در این نسخه نمایشی است؛ اتصال ارسال درخواست به سرویس بک‌اند هنوز انجام نشده است.</p><button className="mn-primary-link" type="button" disabled>ارسال درخواست</button></form></Page>
}

function Partnership() {
  return <Page title="فرم همکاری با ما (ویژه تولیدی)"><form className="mn-form" onSubmit={e=>e.preventDefault()}><div className="mn-form-grid">{[['نام','text'],['نام خانوادگی','text'],['نام تولیدی','text'],['تلفن','tel'],['شهر','text'],['خیابان','text']].map(([label,type])=><label key={label}>{label} *<input type={type} required/></label>)}<label>سابقه همکاری<select defaultValue=""><option value="" disabled>انتخاب کنید</option><option>کمتر از یک سال</option><option>۱ تا ۳ سال</option><option>بیش از ۳ سال</option></select></label><label className="mn-span-2">چه محصولاتی تولید می‌کنید؟<textarea rows="5"/></label></div><p className="mn-form-note">فرم در این نسخه نمایشی است؛ اتصال ارسال درخواست به سرویس بک‌اند هنوز انجام نشده است.</p><button className="mn-primary-link" type="button" disabled>ارسال اطلاعات</button></form></Page>
}

export default function ContentPages({ page }) {
  const pages = {
    about: <About/>, contact: <Support/>, branches: <Branches/>, careers: <Careers/>,
    partnership: <Partnership/>, terms: <Terms/>, club: <Club/>,
  }
  return pages[page] || <Page title="صفحه پیدا نشد"><Link to="/">بازگشت به خانه</Link></Page>
}
