import { useEffect, useState, useSyncExternalStore } from 'react'
import api from '../api.js'

// شمارش درخواست‌هایی که هنوز پاسخشان نیامده است.
let active = 0
const listeners = new Set()
const notify = () => listeners.forEach((listener) => listener())
const subscribe = (listener) => {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

const tracked = new WeakSet()
const done = (config) => {
  if (!config || !tracked.has(config)) return
  tracked.delete(config)
  active = Math.max(0, active - 1)
  if (active === 0) notify()
}

api.interceptors.request.use(
  (config) => {
    tracked.add(config)
    active += 1
    if (active === 1) notify()
    return config
  },
  undefined,
  { synchronous: true },
)
api.interceptors.response.use(
  (response) => {
    done(response?.config)
    return response
  },
  (error) => {
    done(error?.config)
    return Promise.reject(error)
  },
)

/**
 * نوار باریک پایینِ هدر تا وقتی درخواستی به سرور در جریان است.
 * فقط بعد از ۳۰۰ میلی‌ثانیه پیدا می‌شود تا پاسخ‌های سریع باعث چشمک زدنش نشوند.
 */
export default function RequestProgress() {
  const busy = useSyncExternalStore(subscribe, () => active > 0, () => false)
  const [shown, setShown] = useState(false)

  useEffect(() => {
    if (!busy) return undefined
    const timer = setTimeout(() => setShown(true), 300)
    return () => {
      clearTimeout(timer)
      setShown(false)
    }
  }, [busy])

  if (!shown) return null
  return (
    <div className="request-progress" role="progressbar" aria-label="در حال بارگذاری">
      <div />
    </div>
  )
}
