import { useMemo, useState } from 'react'
import Icon from './Icons.jsx'

const collator = new Intl.Collator('fa', { numeric: true, sensitivity: 'base' })
const fa = (n) => n.toLocaleString('fa-IR')
const isBlank = (v) => v === null || v === undefined || v === ''

// مرتب‌سازی پایدار: الفبای فارسی، عددها به مقدار، خانه‌های خالی همیشه آخر.
function sortRows(rows, sort, getValue) {
  if (!sort) return rows
  const factor = sort.direction === 'desc' ? -1 : 1
  return rows
    .map((row, index) => ({ row, index, value: getValue(row, sort.key) }))
    .sort((a, b) => {
      if (isBlank(a.value) || isBlank(b.value)) {
        if (isBlank(a.value) && isBlank(b.value)) return a.index - b.index
        return isBlank(a.value) ? 1 : -1
      }
      const byValue =
        typeof a.value === 'number' && typeof b.value === 'number'
          ? a.value - b.value
          : collator.compare(String(a.value), String(b.value))
      return byValue * factor || a.index - b.index
    })
    .map((x) => x.row)
}

// شماره‌ی صفحه‌ها با فاصله: (۵ از ۱۰) → ۱ … ۴ ۵ ۶ … ۱۰
function pageRange(current, count) {
  const start = Math.max(2, current - 1)
  const end = Math.min(count - 1, current + 1)
  const pages = [1]
  if (start > 2) pages.push('…')
  for (let p = start; p <= end; p++) pages.push(p)
  if (end < count - 1) pages.push('…')
  if (count > 1) pages.push(count)
  return pages
}

/**
 * جدول داده‌ی پنل مدیریت: جستجو، مرتب‌سازی با کلیک روی عنوان ستون، شماره‌ی ردیف،
 * صفحه‌بندی و دکمه‌های عملیات که با رفتن نشانگر روی ردیف ظاهر می‌شوند.
 *
 * columns: [{ key, label, sortable, render(row), value(row), align: 'end', ltr }]
 *   value مقدار خام برای مرتب‌سازی و جستجو است؛ اگر نباشد row[key] استفاده می‌شود.
 * rowActions: [{ label, icon, tone: 'primary' | 'danger', onAction(row) }]
 */
export default function DataTable({
  columns,
  rows,
  rowActions = [],
  title,
  toolbar,
  searchable = true,
  pageSize = 10,
  loading = false,
  emptyText = 'داده‌ای برای نمایش وجود ندارد',
  activeKey,
}) {
  const [query, setQuery] = useState('')
  const [sort, setSort] = useState(null)
  const [page, setPage] = useState(1)

  const visible = useMemo(() => {
    const getValue = (row, key) => {
      const col = columns.find((c) => c.key === key)
      return col?.value ? col.value(row) : row?.[key]
    }
    const q = query.trim().toLocaleLowerCase('fa')
    const filtered = q
      ? rows.filter((row) => columns.some((c) => String(getValue(row, c.key) ?? '').toLocaleLowerCase('fa').includes(q)))
      : rows
    return sortRows(filtered, sort, getValue)
  }, [rows, columns, query, sort])

  const pages = Math.max(1, Math.ceil(visible.length / pageSize))
  const current = Math.min(page, pages)
  const shown = visible.slice((current - 1) * pageSize, current * pageSize)

  // کلیک‌های پیاپی: صعودی ← نزولی ← بدون مرتب‌سازی
  const toggleSort = (key) => {
    setPage(1)
    setSort((s) => (s?.key !== key ? { key, direction: 'asc' } : s.direction === 'asc' ? { key, direction: 'desc' } : null))
  }

  return (
    <div className="dt">
      {(title || searchable || toolbar) && (
        <div className="dt-toolbar">
          {title && <strong className="dt-title">{title}<span className="count">{fa(visible.length)} مورد</span></strong>}
          {toolbar}
          {searchable && (
            <label className="dt-search">
              <Icon name="search" size={18} />
              <input
                type="search"
                placeholder="جستجو در جدول"
                value={query}
                onChange={(e) => { setQuery(e.target.value); setPage(1) }}
              />
            </label>
          )}
        </div>
      )}

      <div className={`dt-scroll ${loading && rows.length ? 'dt-busy' : ''}`}>
        <table>
          <thead>
            <tr>
              <th className="dt-num">ردیف</th>
              {columns.map((col) => {
                const direction = sort?.key === col.key ? sort.direction : null
                return (
                  <th
                    key={col.key}
                    className={col.align === 'end' ? 'end' : ''}
                    aria-sort={direction ? (direction === 'asc' ? 'ascending' : 'descending') : undefined}
                  >
                    {col.sortable ? (
                      <button type="button" className={direction ? 'sorted' : ''} onClick={() => toggleSort(col.key)}>
                        {col.label}
                        <Icon name={direction === 'asc' ? 'up' : direction === 'desc' ? 'down' : 'sort'} size={14} />
                      </button>
                    ) : col.label}
                  </th>
                )
              })}
              {rowActions.length > 0 && <th className="dt-actions-head"><span className="sr-only">عملیات</span></th>}
            </tr>
          </thead>
          <tbody>
            {shown.map((row, i) => (
              <tr key={row.id} className={row.id === activeKey ? 'active' : ''}>
                <td className="dt-num">{fa((current - 1) * pageSize + i + 1)}</td>
                {columns.map((col) => (
                  <td key={col.key} className={col.align === 'end' ? 'end' : ''} dir={col.ltr ? 'ltr' : undefined}>
                    {col.render ? col.render(row) : (row[col.key] ?? '—')}
                  </td>
                ))}
                {rowActions.length > 0 && (
                  <td className="dt-actions">
                    <div className="dt-bar">
                      {rowActions.map((a) => (
                        <button
                          key={a.label}
                          type="button"
                          className={`dt-act ${a.tone || ''}`}
                          aria-label={a.label}
                          data-tip={a.label}
                          onClick={() => a.onAction(row)}
                        >
                          <Icon name={a.icon} size={17} />
                        </button>
                      ))}
                    </div>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
        {shown.length === 0 && (
          <div className="dt-empty">
            {loading ? <><span className="spinner" /> در حال بارگذاری…</> : query ? 'موردی با این جستجو پیدا نشد' : emptyText}
          </div>
        )}
      </div>

      {pages > 1 && (
        <div className="dt-footer">
          <span>
            نمایش {fa((current - 1) * pageSize + 1)} تا {fa(Math.min(current * pageSize, visible.length))} از {fa(visible.length)}
          </span>
          <div className="dt-pages">
            <button type="button" disabled={current === 1} onClick={() => setPage(current - 1)}>قبلی</button>
            {pageRange(current, pages).map((p, i) =>
              p === '…'
                ? <span key={`gap-${i}`}>…</span>
                : <button key={p} type="button" className={p === current ? 'active' : ''} onClick={() => setPage(p)}>{fa(p)}</button>,
            )}
            <button type="button" disabled={current === pages} onClick={() => setPage(current + 1)}>بعدی</button>
          </div>
        </div>
      )}
    </div>
  )
}
