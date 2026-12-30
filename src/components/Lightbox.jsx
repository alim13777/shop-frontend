import { useCallback, useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import Icon from './Icons.jsx'

const MIN = 1
const MAX = 5
const clamp = (n) => Math.min(MAX, Math.max(MIN, n))
const START = { zoom: 1, rotate: 0, x: 0, y: 0 }

/**
 * پنجره‌ی تمام‌صفحه‌ی نمایش عکس: زوم (دکمه، چرخ موس، دوبار کلیک، دو انگشت)،
 * جابه‌جایی با کشیدن، چرخش ۹۰ درجه و رفتن به عکس قبلی/بعدی.
 * کلیدها: Esc بستن، + و - زوم، R چرخش، 0 حالت اول، جهت‌نماها عکس قبلی/بعدی.
 */
export default function Lightbox({ images, index, onIndex, onClose, alt = '' }) {
  const [view, setView] = useState(START)
  const [dragging, setDragging] = useState(false)
  const pointers = useRef(new Map()) // نشانگرهای فعال، برای کشیدن و زوم دوانگشتی
  const pinch = useRef(null)
  const many = images.length > 1

  const go = useCallback(
    (step) => {
      setView(START)
      onIndex((index + step + images.length) % images.length)
    },
    [index, images.length, onIndex],
  )
  const zoomBy = (factor) => setView((v) => {
    const zoom = clamp(v.zoom * factor)
    // با برگشتن به اندازه‌ی اصلی، عکس دوباره وسط می‌آید.
    return zoom === 1 ? { ...v, zoom, x: 0, y: 0 } : { ...v, zoom }
  })
  const rotateBy = (deg) => setView((v) => ({ ...v, rotate: v.rotate + deg }))

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onClose()
      else if (e.key === '+' || e.key === '=') zoomBy(1.3)
      else if (e.key === '-') zoomBy(1 / 1.3)
      else if (e.key === '0') setView(START)
      else if (e.key.toLowerCase() === 'r') rotateBy(90)
      // صفحه راست‌به‌چپ است: جهت‌نمای چپ یعنی عکس بعدی.
      else if (many && e.key === 'ArrowLeft') go(1)
      else if (many && e.key === 'ArrowRight') go(-1)
    }
    window.addEventListener('keydown', onKey)
    // تا پنجره باز است صفحه‌ی زیرش اسکرول نشود.
    const overflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = overflow
    }
  }, [go, many, onClose])

  const distance = () => {
    const [a, b] = [...pointers.current.values()]
    return Math.hypot(a.x - b.x, a.y - b.y)
  }

  const onPointerDown = (e) => {
    e.currentTarget.setPointerCapture(e.pointerId)
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY })
    if (pointers.current.size === 2) pinch.current = { distance: distance(), zoom: view.zoom }
    setDragging(true)
  }
  const onPointerMove = (e) => {
    const last = pointers.current.get(e.pointerId)
    if (!last) return
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY })
    if (pointers.current.size === 2 && pinch.current) {
      const zoom = clamp(pinch.current.zoom * (distance() / pinch.current.distance))
      setView((v) => ({ ...v, zoom }))
    } else if (pointers.current.size === 1 && view.zoom > 1) {
      setView((v) => ({ ...v, x: v.x + e.clientX - last.x, y: v.y + e.clientY - last.y }))
    }
  }
  const onPointerUp = (e) => {
    pointers.current.delete(e.pointerId)
    if (pointers.current.size < 2) pinch.current = null
    if (pointers.current.size === 0) setDragging(false)
  }

  const tools = [
    ['plus', 'بزرگ‌نمایی', () => zoomBy(1.3), view.zoom >= MAX],
    ['minus', 'کوچک‌نمایی', () => zoomBy(1 / 1.3), view.zoom <= MIN],
    ['rotate', 'چرخش به راست', () => rotateBy(90)],
    ['rotate', 'چرخش به چپ', () => rotateBy(-90), false, 'flip'],
    ['expand', 'حالت اول', () => setView(START)],
  ]

  // در body ساخته می‌شود تا انیمیشن و چیدمان صفحه روی جای آن اثر نگذارد.
  return createPortal(
    <div className="lightbox" role="dialog" aria-modal="true" aria-label="نمایش عکس محصول">
      <div className="lightbox-backdrop" onClick={onClose} />

      <div
        className={`lightbox-stage ${view.zoom > 1 ? 'zoomed' : ''} ${dragging ? 'dragging' : ''}`}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        onWheel={(e) => zoomBy(e.deltaY < 0 ? 1.15 : 1 / 1.15)}
        onDoubleClick={() => (view.zoom > 1 ? setView((v) => ({ ...v, zoom: 1, x: 0, y: 0 })) : zoomBy(2.5))}
      >
        <img
          key={images[index]}
          src={images[index]}
          alt={alt}
          draggable={false}
          style={{ transform: `translate(${view.x}px, ${view.y}px) scale(${view.zoom}) rotate(${view.rotate}deg)` }}
        />
      </div>

      <button type="button" className="lightbox-close" aria-label="بستن" onClick={onClose}><Icon name="close" size={22} /></button>

      {many && (
        <>
          <button type="button" className="lightbox-nav prev" aria-label="عکس قبلی" onClick={() => go(-1)}><Icon name="chevron" size={26} /></button>
          <button type="button" className="lightbox-nav next" aria-label="عکس بعدی" onClick={() => go(1)}><Icon name="chevron" size={26} /></button>
        </>
      )}

      <div className="lightbox-tools">
        {tools.map(([icon, label, action, disabled, extra]) => (
          <button key={label} type="button" className={extra || ''} aria-label={label} data-tip={label} disabled={disabled} onClick={action}>
            <Icon name={icon} size={20} />
          </button>
        ))}
        <span className="lightbox-zoom">{Math.round(view.zoom * 100).toLocaleString('fa-IR')}٪</span>
        {many && <span className="lightbox-count">{(index + 1).toLocaleString('fa-IR')} از {images.length.toLocaleString('fa-IR')}</span>}
      </div>
    </div>,
    document.body,
  )
}
