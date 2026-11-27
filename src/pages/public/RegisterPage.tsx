import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { usePageTitle } from '@/hooks/usePageTitle'
import { useAuthStore } from '@/stores/auth'
import { useUiStore } from '@/stores/ui'
import IconBase from '@/components/ui/IconBase'

export default function RegisterPage() {
  const { t } = useTranslation()
  usePageTitle(t('auth.registerTitle'))
  const [name, setName] = useState('')
  const [truck, setTruck] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)

  const login = useAuthStore((s) => s.login)
  const updateProfile = useAuthStore((s) => s.updateProfile)
  const notify = useUiStore((s) => s.notifySuccess)
  const navigate = useNavigate()

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setLoading(true)
    const ok = await login(email, password)
    setLoading(false)
    if (!ok) return
    updateProfile({ name: name || undefined, truck: truck || undefined })
    notify(t('auth.registerSuccess'))
    navigate('/app')
  }

  return (
    <div className="relative flex min-h-screen items-center justify-center bg-gradient-to-br from-brand-50 via-white to-brand-100 px-4 py-10 dark:from-gray-900 dark:via-gray-dark dark:to-gray-900">
      <div className="absolute inset-0 -z-10 overflow-hidden">
        <div className="absolute -top-32 -right-32 h-96 w-96 rounded-full bg-brand-200/40 blur-3xl dark:bg-brand-500/10" />
        <div className="absolute -bottom-32 -left-32 h-96 w-96 rounded-full bg-warning-100/60 blur-3xl dark:bg-brand-700/10" />
      </div>

      <div className="w-full max-w-md">
        <div className="mb-6 flex flex-col items-center">
          <Link to="/" className="flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-500 text-white shadow-theme-md">
            <IconBase name="truck" size={26} />
          </Link>
          <h1 className="mt-5 text-title-sm font-bold text-heading">{t('auth.registerTitle')}</h1>
          <p className="mt-2 text-center text-sm text-muted">{t('auth.registerSubtitle')}</p>
        </div>

        <div className="surface-card rounded-2xl border p-6 shadow-theme-md md:p-8">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm font-medium text-heading" htmlFor="name">{t('auth.name')}</label>
                <input id="name" value={name} onChange={(e) => setName(e.target.value)} className="focus-ring h-11 w-full rounded-lg border border-themed bg-gray-50 px-3 text-sm text-body dark:bg-gray-900" />
              </div>
              <div>
                <label className="mb-2 block text-sm font-medium text-heading" htmlFor="truck">{t('auth.truckName')}</label>
                <input id="truck" value={truck} onChange={(e) => setTruck(e.target.value)} className="focus-ring h-11 w-full rounded-lg border border-themed bg-gray-50 px-3 text-sm text-body dark:bg-gray-900" />
              </div>
            </div>
            <div>
              <label className="mb-2 block text-sm font-medium text-heading" htmlFor="email">{t('auth.email')}</label>
              <input id="email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="seu@email.com" className="focus-ring h-11 w-full rounded-lg border border-themed bg-gray-50 px-3 text-sm text-body dark:bg-gray-900" />
            </div>
            <div>
              <label className="mb-2 block text-sm font-medium text-heading" htmlFor="password">{t('auth.password')}</label>
              <input id="password" type="password" required value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" className="focus-ring h-11 w-full rounded-lg border border-themed bg-gray-50 px-3 text-sm text-body dark:bg-gray-900" />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="flex h-11 w-full items-center justify-center rounded-lg bg-brand-500 text-sm font-medium text-white transition hover:bg-brand-600 focus-ring disabled:opacity-60"
            >
              {loading ? t('auth.loggingIn') : t('auth.registerCta')}
            </button>
          </form>

          <p className="mt-5 text-center text-sm text-muted">
            {t('auth.haveAccount')}{' '}
            <Link to="/login" className="font-medium text-brand-600 hover:text-brand-700">{t('auth.loginCta')}</Link>
          </p>
        </div>
      </div>
    </div>
  )
}
