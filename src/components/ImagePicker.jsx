import { useEffect, useMemo, useRef, useState } from 'react'
import Icon from './Icons.jsx'

/**
 * یک فیلد برای همه‌ی عکس‌های محصول: عکس‌ها با کشیدن و رها کردن یا کلیک اضافه می‌شوند
 * و زیر هر عکس یک چک‌باکس «عکس اصلی» هست (همیشه فقط یکی علامت دارد).
 *
 * saved: عکس‌های ذخیره‌شده [{ key, url }] — files: فایل‌های تازه که هنوز ذخیره نشده‌اند
 * cover: کلید عکس اصلی ('current'، 'image:<id>' یا 'new:<شماره>')
 */
export default function ImagePicker({ saved, files, onFiles, cover, onCover, onRemoveSaved, max = 9, prepare }) {
  const input = useRef(null)
  const [over, setOver] = useState(false)
  const [busy, setBusy] = useState(false)

  const previews = useMemo(() => files.map((f) => URL.createObjectURL(f)), [files])
  useEffect(() => () => previews.forEach((url) => URL.revokeObjectURL(url)), [previews])

  const items = [
    ...saved.map((s) => ({ ...s, isNew: false })),
    ...files.map((f, i) => ({ key: `new:${i}`, url: previews[i], isNew: true, index: i })),
  ]
  const room = max - items.length

  const add = async (list) => {
    const picked = [...list].filter((f) => f.type.startsWith('image/')).slice(0, Math.max(0, room))
    if (!picked.length) return
    setBusy(true)
    const ready = prepare ? await Promise.all(picked.map((f) => prepare(f))) : picked
    setBusy(false)
    onFiles([...files, ...ready])
    if (!items.length) onCover('new:0') // اولین عکس محصول، عکس اصلی می‌شود
  }

  const removeNew = (index) => {
    onFiles(files.filter((_, i) => i !== index))
    // شماره‌ی فایل‌های بعدی یکی کم می‌شود؛ انتخاب عکس اصلی باید با آن جابه‌جا شود.
    const [kind, n] = cover.split(':')
    if (kind !== 'new') return
    if (+n > index) onCover(`new:${n - 1}`)
    else if (+n === index) onCover(saved[0]?.key ?? (files.length > 1 ? 'new:0' : 'current'))
  }

  return (
    <div className="picker">
      <button
        type="button"
        className={`picker-drop ${over ? 'over' : ''}`}
        disabled={room < 1 || busy}
        onClick={() => input.current.click()}
        onDragOver={(e) => { e.preventDefault(); setOver(true) }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => { e.preventDefault(); setOver(false); add(e.dataTransfer.files) }}
      >
        <span className="picker-icon"><Icon name="upload" size={26} /></span>
        <b>{busy ? 'در حال آماده‌سازی عکس‌ها…' : room < 1 ? 'به سقف تعداد عکس رسیده‌اید' : 'عکس‌ها را اینجا رها کنید یا کلیک کنید'}</b>
        <span className="muted small">
          می‌توانید چند عکس را با هم انتخاب کنید · {items.length.toLocaleString('fa-IR')} از {max.toLocaleString('fa-IR')} عکس
        </span>
      </button>
      <input
        ref={input}
        type="file"
        accept="image/*"
        multiple
        hidden
        onChange={(e) => { add(e.target.files); e.target.value = '' }}
      />

      {items.length > 0 && (
        <div className="picker-grid">
          {items.map((item) => (
            <div key={item.key} className={`picker-item ${item.key === cover ? 'cover' : ''}`}>
              <div className="picker-thumb">
                <img src={item.url} alt="" />
                {item.isNew && <span className="picker-badge">جدید</span>}
                <button
                  type="button"
                  className="picker-remove"
                  aria-label="حذف این عکس"
                  onClick={() => (item.isNew ? removeNew(item.index) : onRemoveSaved(item))}
                >
                  <Icon name="trash" size={15} />
                </button>
              </div>
              <label className="picker-cover">
                <input type="checkbox" checked={item.key === cover} onChange={() => onCover(item.key)} />
                <span>عکس اصلی</span>
              </label>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
