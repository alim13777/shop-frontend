import { useCallback, useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import Icon from './Icons.jsx'

const stack = [] // پنجره‌های باز، به ترتیب باز شدن

/**
 * پنجره‌ی پاپ‌آپ: با Esc، دکمه‌ی ضربدر یا کلیک روی فضای تیره بسته می‌شود.
 * تا باز است صفحه‌ی زیرش اسکرول نمی‌شود.
 */
export default function Modal({ title, onClose, children, size = 'md' }) {
  const box = useRef(null)

  useEffect(() => {
    // اگر دو پنجره روی هم باز باشند (مثلاً تأیید حذف روی فرم)، Esc فقط بالایی را می‌بندد.
    const id = Symbol('modal')
    stack.push(id)
    const onKey = (e) => e.key === 'Escape' && stack[stack.length - 1] === id && onClose()
    window.addEventListener('keydown', onKey)
    const overflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    // اولین خانه‌ی فرم (یا خود پنجره) فوکوس می‌گیرد تا بشود بلافاصله تایپ کرد.
    const first = box.current?.querySelector('input:not([type=file]):not([type=checkbox]), select, textarea, [data-autofocus]')
    ;(first || box.current)?.focus()
    return () => {
      stack.splice(stack.indexOf(id), 1)
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = overflow
    }
  }, [onClose])

  return createPortal(
    <div className="modal" role="dialog" aria-modal="true" aria-label={title}>
      <div className="modal-backdrop" onClick={onClose} />
      <div ref={box} className={`modal-box modal-${size}`} tabIndex={-1}>
        <header className="modal-head">
          <h2>{title}</h2>
          <button type="button" className="modal-close" aria-label="بستن" onClick={onClose}><Icon name="close" size={20} /></button>
        </header>
        <div className="modal-body">{children}</div>
      </div>
    </div>,
    document.body,
  )
}

/**
 * جایگزین window.confirm:
 *   const [confirm, confirmModal] = useConfirm()
 *   if (await confirm({ title: 'حذف محصول', text: '…' })) { … }
 *   و {confirmModal} جایی در خروجی کامپوننت گذاشته می‌شود.
 */
// eslint-disable-next-line react-refresh/only-export-components
export function useConfirm() {
  const [ask, setAsk] = useState(null)

  const confirm = useCallback((options) => new Promise((resolve) => setAsk({ ...options, resolve })), [])
  const answer = useCallback((value) => {
    setAsk((current) => {
      current?.resolve(value)
      return null
    })
  }, [])
  const cancel = useCallback(() => answer(false), [answer])

  const modal = ask && (
    <Modal title={ask.title || 'آیا مطمئن هستید؟'} onClose={cancel} size="sm">
      <div className="confirm">
        <span className={`confirm-icon ${ask.danger === false ? '' : 'danger'}`}><Icon name={ask.icon || 'trash'} size={26} /></span>
        <p>{ask.text}</p>
        {ask.note && <p className="muted small">{ask.note}</p>}
      </div>
      <div className="modal-actions">
        <button type="button" className="btn btn-ghost" data-autofocus onClick={cancel}>انصراف</button>
        <button type="button" className={`btn ${ask.danger === false ? '' : 'btn-solid-danger'}`} onClick={() => answer(true)}>
          {ask.confirmText || 'بله، حذف شود'}
        </button>
      </div>
    </Modal>
  )

  return [confirm, modal]
}

/**
 * پیام خطا در یک مودال. هر جا متن خطا هست کافی است <ErrorModal text={error} /> گذاشته شود:
 * با بستن پنجره همان پیام دیگر نشان داده نمی‌شود تا وقتی خطا پاک و دوباره ایجاد شود.
 */
export function ErrorModal({ text, onClose }) {
  const [seen, setSeen] = useState(null)
  if (!text && seen !== null) setSeen(null)

  const close = useCallback(() => {
    setSeen(text)
    onClose?.()
  }, [text, onClose])

  if (!text || seen === text) return null

  return (
    <Modal title="خطا" onClose={close} size="sm">
      <div className="confirm">
        <span className="confirm-icon danger"><Icon name="alert" size={28} /></span>
        <p>{text}</p>
      </div>
      <div className="modal-actions">
        <button type="button" className="btn" data-autofocus onClick={close}>متوجه شدم</button>
      </div>
    </Modal>
  )
}
