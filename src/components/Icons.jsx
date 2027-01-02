// آیکون‌های خطی ساده؛ همه از یک قاب ۲۴×۲۴ استفاده می‌کنند.
const PATHS = {
  cart: 'M3 4h2l2.4 11.2a1 1 0 0 0 1 .8h8.9a1 1 0 0 0 1-.8L20 8H6.2M9.5 20a.5.5 0 1 0 0-1 .5.5 0 0 0 0 1Zm8 0a.5.5 0 1 0 0-1 .5.5 0 0 0 0 1Z',
  user: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm-7 8a7 7 0 0 1 14 0',
  search: 'm20 20-4.2-4.2M17 10.5a6.5 6.5 0 1 1-13 0 6.5 6.5 0 0 1 13 0Z',
  truck: 'M3 6h10v10H3zM13 9h4l3 3v4h-7M7.5 19a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3Zm9 0a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3Z',
  shield: 'M12 3 5 6v5c0 4.5 2.9 8.3 7 10 4.1-1.7 7-5.5 7-10V6l-7-3Zm-3 9 2 2 4-4',
  headset: 'M4 13v-1a8 8 0 0 1 16 0v1M4 13h3v5H5a1 1 0 0 1-1-1v-4Zm16 0h-3v5h2a1 1 0 0 0 1-1v-4Zm-3 5c0 1.7-2 3-5 3',
  wallet: 'M4 7a2 2 0 0 1 2-2h11v3M4 7v10a2 2 0 0 0 2 2h13a1 1 0 0 0 1-1V9a1 1 0 0 0-1-1H6a2 2 0 0 1-2-1Zm12 6.5h.01',
  // دسته‌های صنایع دستی: کوزه، فرش، جعبه‌ی خاتم، کتری مسی، پارچه
  pottery: 'M9 3h6M10 3v3c-3 2-4 5-4 8 0 4 2.5 7 6 7s6-3 6-7c0-3-1-6-4-8V3M6.5 12h11',
  carpet: 'M5 5h14v14H5zM8 5V3M12 5V3M16 5V3M8 21v-2M12 21v-2M16 21v-2M12 9l3 3-3 3-3-3 3-3Z',
  wood: 'M4 9h16v10H4zM4 9l2-4h12l2 4M12 11.5l2.5 2.5-2.5 2.5L9.5 14l2.500-2.500Z',
  metal: 'M7 10h10l-1 8a2 2 0 0 1-2 2h-4a2 2 0 0 1-2-2l-1-8Zm-1 0h12M10 10V8a2 2 0 0 1 4 0v2M17 12c2 0 3 1 3 2.5S19 17 16.500 17M7 13l-3-2',
  textile: 'M4 6c3-2 5 2 8 0s5-2 8 0v12c-3-2-5 2-8 0s-5-2-8 0V6ZM4 12c3-2 5 2 8 0s5-2 8 0',
  box: 'm12 3 8 4.5v9L12 21l-8-4.5v-9L12 3Zm0 9 8-4.5M12 12 4 7.5M12 12v9',
  plus: 'M12 5v14M5 12h14',
  minus: 'M5 12h14',
  trash: 'M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13M10 11v5M14 11v5',
  edit: 'M4 20h4L19 9l-4-4L4 16v4ZM13.5 6.5l4 4',
  // پنجره‌ی نمایش عکس
  close: 'M6 6l12 12M18 6 6 18',
  rotate: 'M20 11a8 8 0 1 0-2.3 6.3M20 4v7h-7',
  upload: 'M12 16V5M7 9.500 12 5l5 4.500M5 16v2a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-2',
  download: 'M12 4v11m-5-5 5 5 5-5M5 19h14',
  alert: 'M12 4 3 19h18L12 4Zm0 6v4m0 3h.01',
  expand: 'M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5',
  // مرتب‌سازی جدول: خنثی، صعودی، نزولی
  sort: 'm8 9 4-4 4 4M8 15l4 4 4-4',
  up: 'M12 19V5M6 11l6-6 6 6',
  down: 'M12 5v14M6 13l6 6 6-6',
  logout: 'M14 4h4a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1h-4M10 16l-4-4 4-4M6 12h9',
  arrow: 'M19 12H5M11 6l-6 6 6 6',
  check: 'm5 12 4.5 4.5L19 7',
  menu: 'M4 7h16M4 12h16M4 17h16',
  chevron: 'm14 7-5 5 5 5',
  store: 'M4 10v9h16v-9M3 10l1.5-5h15L21 10a3 3 0 0 1-6 0 3 3 0 0 1-6 0 3 3 0 0 1-6 0Zm7 9v-5h4v5',
  percent: 'm6 18 12-12M7.5 9a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3Zm9 9a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3Z',
}

const CATEGORY_ICONS = ['pottery', 'carpet', 'wood', 'metal', 'textile']

// eslint-disable-next-line react-refresh/only-export-components
export const categoryIcon = (slug) => (CATEGORY_ICONS.includes(slug) ? slug : 'box')

export default function Icon({ name, size = 20, className = '' }) {
  return (
    <svg
      className={`icon ${className}`}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={PATHS[name] || PATHS.box} />
    </svg>
  )
}
