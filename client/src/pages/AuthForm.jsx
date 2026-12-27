import { useState } from 'react'
import { Link, Navigate, useLocation } from 'react-router-dom'
import { ArrowLeft, ArrowRight, Eye, EyeOff, LoaderCircle, Mail, LockKeyhole, UserRound } from 'lucide-react'
import useAuth from '../hooks/useAuth'
import { message } from '../api/axios'
import { Brand } from '../components/layout/Navbar'

export default function AuthForm({register}) {
  const auth = useAuth()
  const location = useLocation()
  const [busy,setBusy] = useState(false)
  const [show,setShow] = useState(false)
  const [error,setError] = useState('')
  if (auth.user) return <Navigate to={location.state?.from || "/"} replace/>
  const action = register ? 'Create account' : 'Log in'
  async function submit(e) {
    e.preventDefault()
    setBusy(true)
    setError('')
    try {
      await auth[register?'register':'login'](Object.fromEntries(new FormData(e.target)))
    } catch (e) { setError(message(e)) }
    finally { setBusy(false) }
  }
  return <main className="auth">
    <section className="art">
      <Brand/>
      <div className="manifesto">
        <span className="folio">01 / The developer space</span>
        <h2>{register ? <>Every developer<br/>has a <em>story.</em></> : <>Good ideas<br/>deserve to be<br/><em>shared.</em></>}</h2>
      </div>
      <img src="/orbit.svg" alt=""/>
    </section>
    <section className="formSide">
      <form onSubmit={submit}>
        <Link className="back" to="/"><ArrowLeft/>Back to feed</Link>
        <span className="folio">{register?'New account':'Member login'}</span>
        <h1>{register ? <>Join <em>Hashnode.</em></> : <>Back to <em>reading.</em></>}</h1>
        <p>{register ? 'Sign up for a free developer account.' : 'Log in to continue exploring Hashnode.'}</p>
        {register && <label>Name<span className="field"><UserRound/><input required name="name" autoComplete="name" placeholder="Your name"/></span></label>}
        <label>Email<span className="field"><Mail/><input required type="email" name="email" autoComplete="email" placeholder="you@example.com"/></span></label>
        <label htmlFor="password">Password</label>
        <div className="password field">
          <LockKeyhole/>
          <input required id="password" name="password" minLength={8} type={show?'text':'password'} autoComplete={register?'new-password':'current-password'} aria-describedby={register?'limits':undefined}/>
          <button type="button" aria-label={show?'Hide password':'Show password'} onClick={()=>setShow(!show)}>{show?<EyeOff/>:<Eye/>}</button>
        </div>
        {register && <small id="limits">At least 8 characters, up to 72 bytes.</small>}
        {auth.expired && <p role="status">Session expired. Please log in again.</p>}
        {error && <p role="alert">{error}</p>}
        <button className="btn" disabled={busy || auth.loading}>{busy ? <><LoaderCircle/>Please wait…</> : <>{action}<ArrowRight/></>}</button>
        <p>{register?'Already registered? ':'New to Hashnode? '}<Link to={register?'/login':'/register'}>{register?'Log in':'Sign up'}</Link></p>
      </form>
    </section>
  </main>
}

