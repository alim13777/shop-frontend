import api from '../api.js'

const escapeHtml = (value) => String(value ?? '').replace(/[&<>"']/g, (char) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
}[char]))

const money = (value) => `${Number(value || 0).toLocaleString('fa-IR')} تومان`

function invoiceHtml(invoice) {
  const rows = invoice.items.map((item, index) => `
    <tr>
      <td>${(index + 1).toLocaleString('fa-IR')}</td>
      <td>${escapeHtml(item.name)}</td>
      <td>${Number(item.quantity).toLocaleString('fa-IR')}</td>
      <td>${money(item.price)}</td>
      <td>${money(item.total)}</td>
    </tr>
  `).join('')

  const date = new Date(invoice.issued_at).toLocaleString('fa-IR')
  const customer = invoice.customer
  const store = invoice.store

  return `<!doctype html>
<html lang="fa" dir="rtl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>فاکتور ${escapeHtml(invoice.invoice_number)}</title>
<style>
  *{box-sizing:border-box}
  body{margin:0;padding:32px;background:#f4f1eb;color:#25231f;font-family:Tahoma,Arial,sans-serif;font-size:13px;line-height:2}
  .sheet{max-width:850px;margin:auto;background:#fff;padding:42px;border:1px solid #e7e1d8}
  .top{display:flex;justify-content:space-between;gap:24px;align-items:flex-start;border-bottom:2px solid #26231f;padding-bottom:22px}
  h1{font-size:25px;margin:0 0 8px}.muted{color:#777}.number{font-size:15px;font-weight:bold}
  .grid{display:grid;grid-template-columns:1fr 1fr;gap:16px;margin:25px 0}
  .box{border:1px solid #e8e4dd;padding:15px;border-radius:8px}.box h2{font-size:14px;margin:0 0 8px}
  table{width:100%;border-collapse:collapse;margin-top:22px}
  th,td{padding:12px 9px;border-bottom:1px solid #e8e4dd;text-align:right}
  th{background:#f7f5f1;font-weight:bold}
  .total{display:flex;justify-content:space-between;align-items:center;margin-top:22px;padding:18px;background:#f7f5f1;font-size:17px;font-weight:bold}
  .payment{margin-top:20px;padding:15px;border:1px dashed #c8bda9;border-radius:8px}
  .footer{margin-top:38px;text-align:center;color:#777;font-size:11px}
  .actions{text-align:center;margin:22px auto;max-width:850px}
  button{border:0;border-radius:7px;padding:12px 24px;background:#26231f;color:#fff;font:inherit;cursor:pointer}
  @media print{body{padding:0;background:#fff}.sheet{max-width:none;border:0;padding:12mm}.actions{display:none}@page{size:A4;margin:10mm}}
  @media(max-width:600px){body{padding:0}.sheet{padding:18px}.top{display:block}.grid{grid-template-columns:1fr}}
</style>
</head>
<body>
<div class="sheet">
  <div class="top">
    <div><h1>${escapeHtml(store?.name || 'فروشگاه آوا')}</h1><div class="muted">${escapeHtml(store?.phone || '')}</div><div class="muted">${escapeHtml(store?.address || '')}</div></div>
    <div><div class="number">فاکتور فروش</div><div>شماره: ${escapeHtml(invoice.invoice_number)}</div><div>تاریخ: ${escapeHtml(date)}</div></div>
  </div>
  <div class="grid">
    <section class="box"><h2>مشخصات خریدار</h2><div>نام: ${escapeHtml(customer.name)}</div><div>تلفن: ${escapeHtml(customer.phone)}</div><div>کد پستی: ${escapeHtml(customer.postal_code)}</div></section>
    <section class="box"><h2>نشانی تحویل</h2><div>${escapeHtml(customer.province)}، ${escapeHtml(customer.city)}</div><div>${escapeHtml(customer.address)}</div></section>
  </div>
  <div>شماره سفارش: <strong>${Number(invoice.order.id).toLocaleString('fa-IR')}</strong></div>
  <table><thead><tr><th>ردیف</th><th>شرح کالا</th><th>تعداد</th><th>قیمت واحد</th><th>جمع</th></tr></thead><tbody>${rows}</tbody></table>
  <div class="total"><span>مبلغ پرداخت‌شده</span><span>${money(invoice.order.total)}</span></div>
  <div class="payment"><strong>اطلاعات پرداخت</strong><div>درگاه: آقای پرداخت</div><div>کد پیگیری: <span dir="ltr">${escapeHtml(invoice.payment?.tracking_code || '-')}</span></div><div>شماره مرجع: <span dir="ltr">${escapeHtml(invoice.payment?.reference || '-')}</span></div><div>وضعیت: پرداخت موفق</div></div>
  <div class="footer">این فاکتور به‌صورت الکترونیکی صادر شده و نیاز به مهر و امضا ندارد.</div>
</div>
<div class="actions"><button onclick="window.print()">چاپ / ذخیره به‌صورت PDF</button></div>
<script>window.addEventListener('load',()=>setTimeout(()=>window.print(),300))</script>
</body></html>`
}

export async function downloadInvoice(orderId) {
  const popup = window.open('', '_blank')
  if (!popup) throw new Error('برای دریافت فاکتور، پنجره بازشو را در مرورگر مجاز کنید.')

  popup.document.write('<!doctype html><html lang="fa" dir="rtl"><meta charset="utf-8"><body style="font-family:Tahoma;padding:30px">در حال آماده‌سازی فاکتور…</body></html>')
  try {
    const { data } = await api.get(`/orders/${orderId}/invoice`)
    popup.document.open()
    popup.document.write(invoiceHtml(data))
    popup.document.close()
  } catch (error) {
    popup.close()
    throw error
  }
}
