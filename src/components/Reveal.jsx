import { useEffect, useRef, useState } from 'react'

// وقتی عنصر وارد دید کاربر شد true می‌شود (فقط یک بار).
// eslint-disable-next-line react-refresh/only-export-components
export function useInView(threshold = 0.12) {
  const ref = useRef(null)
  const [inView, setInView] = useState(false)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (!('IntersectionObserver' in window)) {
      setInView(true)
      return
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true)
          observer.disconnect()
        }
      },
      { threshold },
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [threshold])

  return [ref, inView]
}

// بخش را هنگام رسیدن اسکرول به آن، نرم ظاهر می‌کند.
export default function Reveal({ as = 'div', className = '', delay = 0, children, ...rest }) {
  const Tag = as
  const [ref, inView] = useInView()
  return (
    <Tag
      ref={ref}
      className={`reveal ${inView ? 'in' : ''} ${className}`}
      style={{ transitionDelay: `${delay}ms` }}
      {...rest}
    >
      {children}
    </Tag>
  )
}

// فرزندان مستقیم را با تأخیر پلکانی و حرکت فنری ظاهر می‌کند (تأخیرها در motion.css).
export function Stagger({ as = 'div', className = '', children, ...rest }) {
  const Tag = as
  const [ref, inView] = useInView(0)
  return (
    <Tag ref={ref} className={\`stagger ${inView ? 'in' : ''} ${className}\`} {...rest}>
      {children}
    </Tag>
  )
}

// عدد را هنگام دیده شدن از صفر تا مقدار واقعی می‌شمارد.
export function CountUp({ value }) {
  const [ref, inView] = useInView(0.5)
  const [shown, setShown] = useState(0)

  useEffect(() => {
    if (!inView || !value) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setShown(value)
      return
    }
    const start = performance.now()
    let frame
    const tick = (now) => {
      const progress = Math.min(1, (now - start) / 1200)
      setShown(Math.round(value * (1 - (1 - progress) ** 3)))
      if (progress < 1) frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [inView, value])

  return <span ref={ref}>{shown.toLocaleString('fa-IR')}</span>
}
