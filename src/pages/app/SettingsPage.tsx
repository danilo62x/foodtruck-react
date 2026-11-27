import { useState } from 'react'
import { Formik, Form } from 'formik'
import { useTranslation } from 'react-i18next'
import { usePageTitle } from '@/hooks/usePageTitle'
import { useAuthStore } from '@/stores/auth'
import { useUiStore } from '@/stores/ui'
import PageHeader from '@/components/app/PageHeader'
import Tabs from '@/components/ui/Tabs'
import Avatar from '@/components/ui/Avatar'
import SwitchToggle from '@/components/ui/SwitchToggle'
import { TextField } from '@/components/ui/FormikField'

export default function SettingsPage() {
  const { t } = useTranslation()
  usePageTitle(t('settings.title'))
  const user = useAuthStore((s) => s.user)
  const updateProfile = useAuthStore((s) => s.updateProfile)
  const notify = useUiStore((s) => s.notifySuccess)
  const [tab, setTab] = useState(0)

  const [notif, setNotif] = useState({ newOrders: true, ready: true, daily: false, marketing: false })

  const profile = (
    <Formik
      initialValues={{ name: user?.name ?? '', email: user?.email ?? '', role: user?.role ?? '' }}
      enableReinitialize
      onSubmit={(values, { setSubmitting }) => {
        updateProfile(values)
        notify(t('settings.profile.saved'))
        setSubmitting(false)
      }}
    >
      <Form className="max-w-xl space-y-4">
        <div className="flex items-center gap-4">
          <Avatar name={user?.name} size="lg" />
          <button type="button" className="rounded-lg border border-themed px-4 py-2 text-sm font-medium text-body hover:bg-gray-50 dark:hover:bg-gray-800">
            {t('settings.profile.changePhoto')}
          </button>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField name="name" label={t('settings.profile.name')} />
          <TextField name="email" label={t('settings.profile.email')} type="email" />
        </div>
        <TextField name="role" label={t('settings.profile.role')} />
        <button type="submit" className="rounded-lg bg-brand-500 px-5 py-2.5 text-sm font-medium text-white hover:bg-brand-600">
          {t('settings.profile.save')}
        </button>
      </Form>
    </Formik>
  )

  const truck = (
    <Formik
      initialValues={{ name: user?.truck ?? 'Smash & Roll', phone: '(11) 99876-5432', instagram: '@smashandroll', avgPrep: 12, pixKey: 'contato@smashandroll.com' }}
      onSubmit={(_v, { setSubmitting }) => {
        notify(t('settings.truck.saved'))
        setSubmitting(false)
      }}
    >
      <Form className="max-w-xl space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField name="name" label={t('settings.truck.name')} />
          <TextField name="phone" label={t('settings.truck.phone')} />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField name="instagram" label={t('settings.truck.instagram')} />
          <TextField name="avgPrep" label={t('settings.truck.avgPrep')} type="number" />
        </div>
        <TextField name="pixKey" label={t('settings.truck.pixKey')} />
        <button type="submit" className="rounded-lg bg-brand-500 px-5 py-2.5 text-sm font-medium text-white hover:bg-brand-600">
          {t('common.save')}
        </button>
      </Form>
    </Formik>
  )

  const Row = ({ k, val, onChange }: { k: string; val: boolean; onChange: (v: boolean) => void }) => (
    <div className="flex items-center justify-between border-b border-themed py-4 last:border-0">
      <div>
        <p className="text-sm font-medium text-heading">{t(`settings.notifications.${k}`)}</p>
        <p className="text-xs text-muted">{t(`settings.notifications.${k}Desc`)}</p>
      </div>
      <SwitchToggle checked={val} onChange={onChange} />
    </div>
  )

  const notifications = (
    <div className="max-w-xl">
      <Row k="newOrders" val={notif.newOrders} onChange={(v) => setNotif({ ...notif, newOrders: v })} />
      <Row k="ready" val={notif.ready} onChange={(v) => setNotif({ ...notif, ready: v })} />
      <Row k="daily" val={notif.daily} onChange={(v) => setNotif({ ...notif, daily: v })} />
      <Row k="marketing" val={notif.marketing} onChange={(v) => setNotif({ ...notif, marketing: v })} />
      <button type="button" onClick={() => notify(t('settings.notifications.saved'))} className="mt-5 rounded-lg bg-brand-500 px-5 py-2.5 text-sm font-medium text-white hover:bg-brand-600">
        {t('common.save')}
      </button>
    </div>
  )

  return (
    <>
      <PageHeader title={t('settings.title')} subtitle={t('settings.subtitle')} />
      <div className="surface-card rounded-2xl border p-6">
        <Tabs
          value={tab}
          onChange={setTab}
          tabs={[
            { label: t('settings.tabs.profile'), icon: 'user', content: profile },
            { label: t('settings.tabs.truck'), icon: 'truck', content: truck },
            { label: t('settings.tabs.notifications'), icon: 'bell', content: notifications },
          ]}
        />
      </div>
    </>
  )
}
