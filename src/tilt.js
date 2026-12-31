// کج شدن سه‌بعدی عکس‌ها زیر نشانگر موس. یک شنونده برای همه‌ی عنصرهای [data-tilt] کافی است؛
// مقدار data-tilt بیشترین زاویه به درجه است (پیش‌فرض ۱۰). برگشت فنری در motion.css است.
export function startTilt() {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
  let active = null

  const release = () => {
    if (!active) return
    active.classList.remove('tilting')
    active.style.removeProperty('--rx')
    active.style.removeProperty('--ry')
    active = null
  }

  const move = (e) => {
    if (e.pointerType !== 'mouse' || reduced.matches) return
    const el = e.target.closest?.('[data-tilt]') || null
    if (el !== active) release()
    if (!el) return
    active = el

    const box = el.getBoundingClientRect()
    const clamp = (n) => Math.min(1, Math.max(0, n))
    const x = clamp((e.clientX - box.left) / box.width)
    const y = clamp((e.clientY - box.top) / box.height)
    const max = Number(el.dataset.tilt) || 10
    el.classList.add('tilting')
    el.style.setProperty('--rx', `${((0.5 - y) * 2 * max).toFixed(2)}deg`)
    el.style.setProperty('--ry', `${((x - 0.5) * 2 * max).toFixed(2)}deg`)
    el.style.setProperty('--gx', `${(x * 100).toFixed(1)}%`)
    el.style.setProperty('--gy', `${(y * 100).toFixed(1)}%`)
  }

  document.addEventListener('pointermove', move, { passive: true })
  document.documentElement.addEventListener('pointerleave', release)
  return () => {
    release()
    document.removeEventListener('pointermove', move)
    document.documentElement.removeEventListener('pointerleave', release)
  }
}
