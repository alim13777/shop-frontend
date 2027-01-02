import { useEffect, useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { errorMessage } from '../api.js'
import { ErrorModal } from '../components/Modal.jsx'
import { useShop } from '../store.jsx'

const toPersianDigits = (value) => String(value).replace(/[0-9]/g, (digit) => '۰۱۲۳۴۵۶۷۸۹'[Number(digit)])
const toEnglishDigits = (value) => String(value).replace(/[۰-۹]/g, (digit) => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(digit))).replace(/[٠-٩]/g, (digit) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(digit)))

function AuthForm({ title, purpose, isRegister = false, footer }) {
  const { user, requestOtp, verifyOtp } = useShop()
  const navigate = useNavigate()
  const location = useLocation()
  const [form, setForm] = useState({ name: '', phone: '', code: '' })
  const [step, setStep] = useState('phone')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [resendIn, setResendIn] = useState(0)
  const target = location.state?.from || '/'

  useEffect(() => {
    if (resendIn <= 0) return undefined
    const timer = window.setTimeout(() => setResendIn((value) => Math.max(0, value - 1)), 1000)
    return () => window.clearTimeout(timer)
  }, [resendIn])

  if (user && !busy) return <Navigate to={target} replace />

  const sendCode = async () => {
    setBusy(true)
    setError('')
    try {
      await requestOtp({ phone: toEnglishDigits(form.phone), purpose, ...(isRegister ? { name: form.name } : {}) })
      setStep('code')
      setResendIn(60)
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      setBusy(false)
    }
  }

  const submit = async (e) => {
    e.preventDefault()
    if (step === 'phone') return sendCode()
    setBusy(true)
    setError('')
    try {
      await verifyOtp({ phone: toEnglishDigits(form.phone), code: toEnglishDigits(form.code), purpose })
      navigate(target, { replace: true })
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="card pad auth">
      <h1>{title}</h1>
      <p className="muted">{step === 'phone' ? 'برای ورود امن، شماره موبایلت را وارد کن تا کد تأیید برایت پیامک شود.' : `کد شش‌رقمی ارسال‌شده به ${form.phone} را وارد کن.`}</p>
      <ErrorModal text={error} />
      <form className="form" onSubmit={submit}>
        {step === 'phone' ? (
          <>
            {isRegister && (
              <label>
                نام و نام خانوادگی
                <input type="text" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
              </label>
            )}
            <label>
              شماره موبایل
              <input
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                dir="ltr"
                required
                placeholder="۰۹۱۲۳۴۵۶۷۸۹"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: toPersianDigits(e.target.value.replace(/[^0-9۰-۹٠-٩]/g, '').slice(0, 11)) })}
              />
            </label>
          </>
        ) : (
          <>
            <label>
              کد تأیید پیامک‌شده
              <div className="otp-input-wrap" dir="ltr">
                <div className="otp-boxes" aria-hidden="true">
                  {Array.from({ length: 6 }, (_, index) => (
                    <span className={index === form.code.length ? 'active' : ''} key={index}>
                      {form.code[index] || ''}
                    </span>
                  ))}
                </div>
                <input
                  className="otp-native-input"
                  type="text"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  dir="ltr"
                  aria-label="کد شش‌رقمی تأیید"
                  required
                  maxLength={6}
                  pattern="[0-9۰-۹]{6}"
                  value={form.code}
                  onChange={(e) => setForm({ ...form, code: toPersianDigits(toEnglishDigits(e.target.value).replace(/[^0-9]/g, '').slice(0, 6)) })}
                />
              </div>
            </label>
            <button type="button" className="btn btn-outline block" disabled={busy} onClick={() => { setStep('phone'); setForm({ ...form, code: '' }); setError('') }}>
              ویرایش شماره موبایل
            </button>
          </>
        )}
        <button className="btn block" disabled={busy}>
          {busy ? 'لطفاً صبر کنید...' : step === 'phone' ? 'ارسال کد تأیید' : 'تأیید و ورود'}
        </button>
      </form>
      {step === 'code' && (
        <button type="button" className="btn btn-ghost block" disabled={busy || resendIn > 0} onClick={sendCode}>
          {resendIn > 0 ? `ارسال مجدد کد پس از ${toPersianDigits(resendIn)} ثانیه` : 'ارسال مجدد کد'}
        </button>
      )}
      <p className="muted">{footer}</p>
    </div>
  )
}

export function Login() {
  const { state } = useLocation()
  return (
    <AuthForm
      title="ورود با کد یک‌بارمصرف"
      purpose="login"
      footer={<>حساب ندارید؟ <Link to="/register" state={state}>ثبت‌نام کنید</Link></>}
    />
  )
}

export function Register() {
  const { state } = useLocation()
  return (
    <AuthForm
      title="ثبت‌نام با شماره موبایل"
      purpose="register"
      isRegister
      footer={<>قبلاً ثبت‌نام کرده‌اید؟ <Link to="/login" state={state}>وارد شوید</Link></>}
    />
  )
}
