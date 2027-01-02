import { useEffect, useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { errorMessage } from '../api.js'
import { ErrorModal } from '../components/Modal.jsx'
import { useShop } from '../store.jsx'

const toPersianDigits = (value) => String(value).replace(/[0-9]/g, (digit) => '۰۱۲۳۴۵۶۷۸۹'[Number(digit)])
const toEnglishDigits = (value) => String(value).replace(/[۰-۹]/g, (digit) => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(digit))).replace(/[٠-٩]/g, (digit) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(digit)))

function AuthForm({ mode = 'login' }) {
  const { user, requestOtp, verifyOtp, loginWithPassword } = useShop()
  const navigate = useNavigate()
  const location = useLocation()
  const [method, setMethod] = useState(mode === 'register' ? 'otp' : 'otp')
  const [step, setStep] = useState('details')
  const [form, setForm] = useState({ name: '', phone: '', password: '', password_confirmation: '', code: '' })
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

  const update = (field, value) => setForm((current) => ({ ...current, [field]: value }))
  const sendCode = async () => {
    setBusy(true); setError('')
    try {
      const purpose = mode === 'register' ? 'register' : mode === 'forgot' ? 'reset_password' : 'login'
      await requestOtp({
        phone: toEnglishDigits(form.phone),
        purpose,
        ...(mode === 'register' ? { name: form.name, password: form.password } : {}),
      })
      setStep('code')
      setResendIn(60)
    } catch (err) { setError(errorMessage(err)) }
    finally { setBusy(false) }
  }

  const submit = async (event) => {
    event.preventDefault()
    setBusy(true); setError('')
    try {
      if (mode === 'login' && method === 'password') {
        await loginWithPassword({ phone: toEnglishDigits(form.phone), password: form.password })
        navigate(target, { replace: true })
        return
      }
      if (step === 'details') {
        if (mode === 'register' && form.password !== form.password_confirmation) throw new Error('تکرار رمز عبور مطابقت ندارد.')
        await sendCode()
        return
      }
      const purpose = mode === 'register' ? 'register' : mode === 'forgot' ? 'reset_password' : 'login'
      if (mode === 'forgot' && form.password !== form.password_confirmation) throw new Error('تکرار رمز عبور مطابقت ندارد.')
      await verifyOtp({
        phone: toEnglishDigits(form.phone),
        code: toEnglishDigits(form.code),
        purpose,
        ...(mode === 'forgot' ? { password: form.password } : {}),
      })
      navigate(target, { replace: true })
    } catch (err) { setError(err.response ? errorMessage(err) : err.message || 'خطایی رخ داد.') }
    finally { setBusy(false) }
  }

  const changeMethod = (value) => { setMethod(value); setStep('details'); setError('') }

  return (
    <div className="card pad auth">
      <h1>{mode === 'register' ? 'ایجاد حساب کاربری' : mode === 'forgot' ? 'بازیابی رمز عبور' : 'ورود به حساب کاربری'}</h1>
      {mode === 'login' && (
        <div className="auth-methods" role="group" aria-label="روش ورود">
          <button type="button" className={method === 'otp' ? 'btn' : 'btn btn-outline'} onClick={() => changeMethod('otp')}>ورود با پیامک</button>
          <button type="button" className={method === 'password' ? 'btn' : 'btn btn-outline'} onClick={() => changeMethod('password')}>ورود با رمز عبور</button>
        </div>
      )}
      <p className="muted">
        {step === 'code' ? `کد شش‌رقمی ارسال‌شده به ${form.phone} را وارد کنید.` :
          mode === 'forgot' ? 'شماره موبایل و رمز عبور جدید را وارد کنید؛ کد تأیید برایتان پیامک می‌شود.' :
          mode === 'register' ? 'اطلاعات حساب و رمز عبور خود را وارد کنید.' :
          method === 'password' ? 'با شماره موبایل و رمز عبور وارد شوید.' : 'شماره موبایل خود را وارد کنید تا کد تأیید پیامک شود.'}
      </p>
      <ErrorModal text={error} />
      <form className="form" onSubmit={submit}>
        {step === 'details' ? (
          <>
            {mode === 'register' && <label>نام و نام خانوادگی<input required value={form.name} onChange={(e) => update('name', e.target.value)} /></label>}
            <label>شماره موبایل
              <input type="tel" inputMode="tel" autoComplete="tel" dir="ltr" required placeholder="۰۹۱۲۳۴۵۶۷۸۹"
                value={form.phone}
                onChange={(e) => update('phone', toPersianDigits(e.target.value.replace(/[^0-9۰-۹٠-٩]/g, '').slice(0, 11)))} />
            </label>
            {(mode === 'register' || mode === 'forgot' || (mode === 'login' && method === 'password')) && (
              <label>{mode === 'forgot' ? 'رمز عبور جدید' : 'رمز عبور'}
                <input type="password" required minLength={8} maxLength={128} autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                  value={form.password} onChange={(e) => update('password', e.target.value)} />
              </label>
            )}
            {mode === 'register' && (
              <label>تکرار رمز عبور
                <input type="password" required minLength={8} maxLength={128} autoComplete="new-password"
                  value={form.password_confirmation} onChange={(e) => update('password_confirmation', e.target.value)} />
              </label>
            )}
          </>
        ) : (
          <>
            <label>کد تأیید پیامکی
              <input type="text" inputMode="numeric" autoComplete="one-time-code" dir="ltr" required maxLength={6}
                value={form.code} onChange={(e) => update('code', toPersianDigits(toEnglishDigits(e.target.value).replace(/[^0-9]/g, '').slice(0, 6)))} />
            </label>
            {mode === 'forgot' && <label>تکرار رمز عبور جدید
              <input type="password" required minLength={8} maxLength={128} autoComplete="new-password"
                value={form.password_confirmation} onChange={(e) => update('password_confirmation', e.target.value)} />
            </label>}
            <button type="button" className="btn btn-outline block" onClick={() => { setStep('details'); update('code', '') }}>ویرایش اطلاعات</button>
          </>
        )}
        <button className="btn block" disabled={busy}>
          {busy ? 'لطفاً صبر کنید...' : step === 'code' ? (mode === 'forgot' ? 'تغییر رمز و ورود' : 'تأیید و ورود') :
            mode === 'login' && method === 'password' ? 'ورود' : mode === 'forgot' ? 'ارسال کد بازیابی' : mode === 'register' ? 'ثبت‌نام و ارسال کد' : 'ارسال کد تأیید'}
        </button>
      </form>
      {step === 'code' && (
        <button type="button" className="btn btn-ghost block" disabled={busy || resendIn > 0} onClick={sendCode}>
          {resendIn > 0 ? `ارسال مجدد کد پس از ${toPersianDigits(resendIn)} ثانیه` : 'ارسال مجدد کد'}
        </button>
      )}
      <p className="muted">
        {mode === 'register' ? <>قبلاً ثبت‌نام کرده‌اید؟ <Link to="/login" state={location.state}>وارد شوید</Link></> :
          mode === 'forgot' ? <>رمز را به خاطر آوردید؟ <Link to="/login" state={location.state}>بازگشت به ورود</Link></> :
          <>حساب ندارید؟ <Link to="/register" state={location.state}>ثبت‌نام کنید</Link>
            {method === 'password' && <> · <Link to="/forgot-password" state={location.state}>فراموشی رمز عبور</Link></>}</>}
      </p>
      {mode === 'login' && method === 'otp' && <p className="muted"><Link to="/forgot-password" state={location.state}>فراموشی رمز عبور</Link></p>}
    </div>
  )
}

export function Login() { return <AuthForm mode="login" /> }
export function Register() { return <AuthForm mode="register" /> }
export function ForgotPassword() { return <AuthForm mode="forgot" /> }
