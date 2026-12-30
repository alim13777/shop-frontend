import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react'
import api from './api.js'

const ShopContext = createContext(null)
const EMPTY_CART = { items: [], count: 0, total: 0 }

export function ShopProvider({ children }) {
  const [user, setUser] = useState(null)
  const [cart, setCart] = useState(EMPTY_CART)
  const [ready, setReady] = useState(false)
  const [toasts, setToasts] = useState([])
  const toastId = useRef(0)
  const [errorText, setErrorText] = useState('')
  const clearError = useCallback(() => setErrorText(''), [])

  // پیام کوتاهی که چند ثانیه گوشه‌ی صفحه می‌ماند.
  const toast = useCallback((text, type = 'success') => {
    // خطاها به‌جای پیام گوشه‌ی صفحه در مودال خطا نشان داده می‌شوند.
    if (type === 'error') return setErrorText(text)
    const id = ++toastId.current
    setToasts((list) => [...list, { id, text, type }])
    setTimeout(() => setToasts((list) => list.filter((t) => t.id !== id)), 3200)
  }, [])

  const loadCart = useCallback(async () => {
    const { data } = await api.get('/cart')
    setCart(data)
  }, [])

  // با توکن ذخیره‌شده، کاربر و سبد را بازیابی می‌کند.
  useEffect(() => {
    if (!localStorage.getItem('token')) {
      setReady(true)
      return
    }
    api
      .get('/me')
      .then(({ data }) => {
        setUser(data)
        return loadCart()
      })
      .catch(() => localStorage.removeItem('token'))
      .finally(() => setReady(true))
  }, [loadCart])

  const signIn = async (path, payload) => {
    const { data } = await api.post(path, payload)
    localStorage.setItem('token', data.token)
    setUser(data.user)
    await loadCart()
  }

  const logout = async () => {
    await api.post('/logout').catch(() => {})
    localStorage.removeItem('token')
    setUser(null)
    setCart(EMPTY_CART)
  }

  const value = {
    user,
    cart,
    ready,
    toasts,
    toast,
    errorText,
    showError: setErrorText,
    clearError,
    login: (payload) => signIn('/login', payload),
    register: (payload) => signIn('/register', payload),
    logout,
    loadCart,
    addToCart: async (productId, quantity = 1) =>
      setCart((await api.post('/cart', { product_id: productId, quantity })).data),
    updateCartItem: async (id, quantity) =>
      setCart((await api.patch(`/cart/${id}`, { quantity })).data),
    removeCartItem: async (id) => setCart((await api.delete(`/cart/${id}`)).data),
  }

  return <ShopContext.Provider value={value}>{children}</ShopContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export const useShop = () => useContext(ShopContext)
