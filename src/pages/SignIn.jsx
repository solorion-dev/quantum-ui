import { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { toast } from 'sonner'
import { Mail, KeyRound, Fingerprint, ArrowLeft, Lock } from 'lucide-react'
import { useSettings } from '../lib/settings'
import { useAuth } from '../lib/auth'
import { useI18n } from '../lib/i18n'
import { HorizonMark, Wordmark, BrandMark } from '../components/brand/Logo'
import { Button, Separator, OtpInput, Alert, Form, FormField, FormSubmit, FormError, useZodForm, z } from '../components/ui'

const schema = z.object({
  email: z.email('Enter a valid email address'),
  password: z.string().min(1, 'Enter your password'),
  remember: z.boolean()
})

export default function SignIn() {
  const { settings } = useSettings()
  const { t } = useI18n()
  const { signIn, verifyMfa, pending, cancelMfa, provider } = useAuth()
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const next = params.get('next') || '/app'
  const [code, setCode] = useState('')
  const [verifying, setVerifying] = useState(false)
  const [mfaError, setMfaError] = useState('')
  const form = useZodForm(schema, { defaultValues: { email: 'scott@solorion.dev', password: '', remember: true } })
  const { app, org, tagline, host } = settings.brand

  const done = () => { toast.success(t('auth.welcome', { app })); navigate(next, { replace: true }) }
  const submit = async (values) => {
    const res = await signIn(values)
    if (!res.mfaRequired) done()
  }
  const verify = async (c = code) => {
    setVerifying(true); setMfaError('')
    try { await verifyMfa(c); done() } catch (e) { setMfaError(e.message); setCode('') } finally { setVerifying(false) }
  }

  return (
    <div className="auth">
      <div className="auth-art">
        <div className="row" style={{ gap: 12 }}><BrandMark size={28} /><Wordmark size={14}>{org.toUpperCase()}</Wordmark></div>
        <div style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', opacity: 0.95 }}><HorizonMark size={300} /></div>
        <div style={{ position: 'relative' }}>
          <p style={{ fontFamily: 'var(--font-heading)', fontSize: 28, lineHeight: 1.25, margin: 0, maxWidth: '20ch' }}>“{tagline}”</p>
          <p style={{ opacity: 0.55, margin: '12px 0 0', fontSize: 14 }}>{app} · {host}</p>
        </div>
      </div>
      <div className="auth-form">
        <div style={{ width: 'min(380px, 100%)' }}>
          <Link to="/" className="subtle row" style={{ gap: 6, fontSize: 'var(--fs-sm)', marginBottom: 32, textDecoration: 'none' }}><ArrowLeft style={{ width: 14 }} />{t('auth.back')}</Link>
          {!pending ? (
            <Form form={form} onSubmit={submit} className="stack lg">
              <div>
                <h1 style={{ margin: 0, fontSize: 'var(--fs-2xl)' }}>{t('auth.signInTo', { app })}</h1>
                <p className="muted" style={{ margin: '8px 0 0' }}>{t('auth.useAccount', { org })}</p>
              </div>
              {params.get('next') && <Alert tone="info" title={t('auth.required')} />}
              <Button type="button" variant="outline" block onClick={() => toast('Passkeys need HTTPS — wire WebAuthn into your auth adapter')}><Fingerprint />{t('auth.passkey')}</Button>
              <Separator label={t('auth.or')} />
              <FormField name="email" label={t('auth.email')} type="email" icon={Mail} autoComplete="email" />
              <FormField name="password" label={t('auth.password')} type="password" icon={KeyRound} autoComplete="current-password"
                placeholder={provider === 'demo' ? 'Any password (try “wrong”)' : ''}
                extra={<a href="#" onClick={(e) => { e.preventDefault(); toast('Reset link sent') }} style={{ fontSize: 'var(--fs-xs)' }}>{t('auth.forgot')}</a>} />
              <FormField name="remember" control="checkbox" label={t('auth.remember')} />
              <FormError />
              <FormSubmit block size="lg">{t('auth.continue')}</FormSubmit>
            </Form>
          ) : (
            <div className="stack lg">
              <div>
                <div className="feature-icon"><Lock /></div>
                <h1 style={{ margin: 0, fontSize: 'var(--fs-2xl)' }}>{t('auth.twoStep')}</h1>
                <p className="muted" style={{ margin: '8px 0 0' }}>{t('auth.twoStepDesc')} {provider === 'demo' && '(Any 6 digits work in demo mode.)'}</p>
              </div>
              <OtpInput value={code} onChange={setCode} onComplete={verify} />
              {mfaError && <Alert tone="danger" title={mfaError} />}
              <Button variant="primary" block size="lg" disabled={code.length < 6} loading={verifying} onClick={() => verify()}>{t('auth.verify')}</Button>
              <Button variant="ghost" block onClick={() => { cancelMfa(); setCode('') }}>{t('auth.different')}</Button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
