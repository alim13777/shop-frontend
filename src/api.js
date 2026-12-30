import axios from 'axios'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'https://shop-backend.wasmer.app/api',
  headers: { Accept: 'application/json' },
})

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

// پیام خطای قابل نمایش را از پاسخ لاراول بیرون می‌کشد.
export function errorMessage(error) {
  const data = error.response?.data
  if (data?.errors) return Object.values(data.errors).flat().join(' ')
  if (data?.message) return data.message
  if (!error.response) return 'ارتباط با سرور برقرار نشد.'
  return 'خطایی رخ داد. دوباره تلاش کنید.'
}

export const toman = (value) => `${Number(value).toLocaleString('fa-IR')} تومان`

export const STATUS_LABELS = {
  pending_payment: 'در انتظار پرداخت',
  paid: 'پرداخت‌شده',
  processing: 'در حال آماده‌سازی',
  shipped: 'ارسال‌شده',
  delivered: 'تحویل‌شده',
  cancelled: 'لغوشده',
}

export default api
