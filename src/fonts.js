import '@fontsource-variable/vazirmatn'

// «لحظه» فقط وقتی ثبت می‌شود که فایلش در assets/fonts باشد؛ وگرنه وزیرمتن می‌ماند.
const files = import.meta.glob('./assets/fonts/Lahzeh.woff2', { eager: true, query: '?url', import: 'default' })

for (const url of Object.values(files)) {
  document.fonts.add(new FontFace('Lahzeh', `url("${url}") format("woff2")`, { weight: '100 900', display: 'swap' }))
}
