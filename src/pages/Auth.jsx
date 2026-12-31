import { useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { errorMessage } from '../api.js'
import { ErrorModal } from '../components/Modal.jsx'
import { useShop } from '../store.jsx'

function AuthForm({ title, fields, action, footer }) {
  const { user } = useShop()
  const navigate = useNavigate()
  const location = useLocation()
  const [form, setForm] = useState({})
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const target = location.state?.from || '/'

  if (user && !busy) return <Navigate to={target} replace />

  const submit = async (e) => {
    e.preventDefault()
    setBusy(true)
    setError('')
    try {
      await action(form)
      navigate(target, { replace: true })
    } catch (err) {
      setError(errorMessage(err))
      setBusy(false)
    }
  }

  return (
    <main className="mn-auth-page"><div className="mn-auth-card">
      <h1>{title}</h1>
      <ErrorModal text={error} />
      <form className="form" onSubmit={submit}>
        {fields.map(([key, label, type, required = true]) => (
          <label key={key}>
            {label}
            <input
              type={type}
              required={required}
              dir={type === 'text' ? undefined : 'ltr'}
              value={form[key] || ''}
              onChange={(e) => setForm({ ...form, [key]: e.target.value })}
            />
          </label>
        ))}
        <button className="btn block" disabled={busy}>{title}</button>
      </form>
      <p className="muted">{footer}</p>
    </div></main>
  )
}

export function Login() {
  const { login } = useShop()
  const { state } = useLocation()
  return (
    <AuthForm
      title="ورود"
      action={login}
      fields={[
        ['phone', 'شماره موبایل', 'tel'],
        ['password', 'رمز عبور', 'password'],
      ]}
      footer={<>حساب ندارید؟ <Link to="/register" state={state}>ثبت‌نام کنید</Link></>}
    />
  )
}

export function Register() {
  const { register } = useShop()
  const { state } = useLocation()
  return (
    <AuthForm
      title="ثبت‌نام"
      action={register}
      fields={[
        ['name', 'نام و نام خانوادگی', 'text'],
        ['phone', 'شماره موبایل (مثلاً ۰۹۱۲۳۴۵۶۷۸۹)', 'tel'],
        ['password', 'رمز عبور (حداقل ۸ نویسه)', 'password'],
        ['password_confirmation', 'تکرار رمز عبور', 'password'],
      ]}
      footer={<>قبلاً ثبت‌نام کرده‌اید؟ <Link to="/login" state={state}>وارد شوید</Link></>}
    />
  )
}
