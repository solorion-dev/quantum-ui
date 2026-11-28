import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { Mail, KeyRound, Fingerprint, ArrowLeft, Lock } from 'lucide-react'
import { useSettings } from '../lib/settings'
import { HorizonMark, Wordmark, BrandMark } from '../components/brand/Logo'
import { Button, Field, Input, InputGroup, Checkbox, Separator, OtpInput } from '../components/ui'

export default function SignIn() {
  const { settings } = useSettings()
  const navigate = useNavigate()
  const [step, setStep] = useState('creds')
  const [email, setEmail] = useState('scott@solorion.dev')
  const [pw, setPw] = useState('')
  const [code, setCode] = useState('')
  const [loading, setLoading] = useState(false)
  const [remember, setRemember] = useState(true)

  const submit = (e) => {
    e.preventDefault()
    if (!pw) return toast.error('Enter your password')
    setLoading(true)
    setTimeout(() => { setLoading(false); setStep('otp') }, 700)
  }
  const verify = (c) => {
    setLoading(true)
    setTimeout(() => { setLoading(false); toast.success(`Welcome back to ${settings.brand.app}`); navigate('/app') }, 600)
  }

  return (
    <div className="auth">
      <div className="auth-art">
        <div className="row" style={{ gap: 12 }}><BrandMark size={28} /><Wordmark size={14}>{settings.brand.org.toUpperCase()}</Wordmark></div>
        <div style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', opacity: 0.95 }}><HorizonMark size={300} /></div>
        <div style={{ position: 'relative' }}>
          <p style={{ fontFamily: 'var(--font-heading)', fontSize: 28, lineHeight: 1.25, margin: 0, maxWidth: '20ch' }}>“{settings.brand.tagline}”</p>
          <p style={{ opacity: 0.55, margin: '12px 0 0', fontSize: 14 }}>{settings.brand.app} · running on {settings.brand.host}</p>
        </div>
      </div>
      <div className="auth-form">
        <div style={{ width: 'min(380px, 100%)' }}>
          <Link to="/" className="subtle row" style={{ gap: 6, fontSize: 'var(--fs-sm)', marginBottom: 32, textDecoration: 'none' }}><ArrowLeft style={{ width: 14 }} />Back to site</Link>
          {step === 'creds' ? (
            <form onSubmit={submit} className="stack lg">
              <div>
                <h1 style={{ margin: 0, fontSize: 'var(--fs-2xl)' }}>Sign in to {settings.brand.app}</h1>
                <p className="muted" style={{ margin: '8px 0 0' }}>Use your {settings.brand.org} account.</p>
              </div>
              <Button type="button" variant="outline" block onClick={() => toast('Passkeys require HTTPS on tritium.local')}><Fingerprint />Continue with passkey</Button>
              <Separator label="or" />
              <Field label="Email" htmlFor="em"><InputGroup icon={Mail}><Input id="em" type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" /></InputGroup></Field>
              <Field label="Password" htmlFor="pw" extra={<a href="#" onClick={(e) => { e.preventDefault(); toast('Reset link sent') }} style={{ fontSize: 'var(--fs-xs)' }}>Forgot?</a>}>
                <InputGroup icon={KeyRound}><Input id="pw" type="password" value={pw} onChange={(e) => setPw(e.target.value)} placeholder="Any password works" autoComplete="current-password" /></InputGroup>
              </Field>
              <Checkbox id="rem" checked={remember} onCheckedChange={(v) => setRemember(!!v)} label="Keep me signed in on this device" />
              <Button type="submit" variant="primary" block size="lg" loading={loading}>Continue</Button>
            </form>
          ) : (
            <div className="stack lg">
              <div>
                <div className="feature-icon"><Lock /></div>
                <h1 style={{ margin: 0, fontSize: 'var(--fs-2xl)' }}>Two-step verification</h1>
                <p className="muted" style={{ margin: '8px 0 0' }}>Enter the 6-digit code from your authenticator. Any code works in this demo.</p>
              </div>
              <OtpInput value={code} onChange={setCode} onComplete={verify} />
              <Button variant="primary" block size="lg" disabled={code.length < 6} loading={loading} onClick={() => verify(code)}>Verify</Button>
              <Button variant="ghost" block onClick={() => setStep('creds')}>Use a different account</Button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
