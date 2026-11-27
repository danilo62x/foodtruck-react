import { useState } from 'react'
import { Formik, Form } from 'formik'
import { useTranslation } from 'react-i18next'
import { usePageTitle } from '@/hooks/usePageTitle'
import { useShopStore } from '@/stores/shop'
import { useUiStore } from '@/stores/ui'
import { todayLocation } from '@/data/query'
import type { TruckStop } from '@/data/types'
import PageHeader from '@/components/app/PageHeader'
import ModalBase from '@/components/ui/ModalBase'
import IconBase from '@/components/ui/IconBase'
import { TextField } from '@/components/ui/FormikField'

export default function LocationAdminPage() {
  const { t } = useTranslation()
  usePageTitle(t('locationAdmin.title'))
  const stops = useShopStore((s) => s.stops)
  const updateStop = useShopStore((s) => s.updateStop)
  const notify = useUiStore((s) => s.notifySuccess)
  const today = todayLocation(stops)

  const [editing, setEditing] = useState<TruckStop | null>(null)

  return (
    <>
      <PageHeader title={t('locationAdmin.title')} subtitle={t('locationAdmin.subtitle')} />

      <div className="overflow-hidden rounded-2xl border border-themed surface-card">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-themed text-muted">
              <th className="px-5 py-3 font-medium">{t('locationAdmin.columns.day')}</th>
              <th className="px-5 py-3 font-medium">{t('locationAdmin.columns.place')}</th>
              <th className="px-5 py-3 font-medium">{t('locationAdmin.columns.area')}</th>
              <th className="px-5 py-3 font-medium">{t('locationAdmin.columns.hours')}</th>
              <th className="px-5 py-3 text-right font-medium">{t('manage.columns.actions')}</th>
            </tr>
          </thead>
          <tbody>
            {stops.map((stop) => (
              <tr key={stop.id} className="border-b border-themed last:border-0">
                <td className="px-5 py-3">
                  <span className="flex items-center gap-2 font-medium text-heading">
                    {t(`days.${stop.day}`)}
                    {stop.id === today.id && (
                      <span className="rounded-full bg-brand-500 px-2 py-0.5 text-[10px] font-semibold uppercase text-white">{t('location.today')}</span>
                    )}
                  </span>
                </td>
                <td className="px-5 py-3 text-heading">{stop.place}</td>
                <td className="px-5 py-3 text-muted">{stop.area}</td>
                <td className="px-5 py-3 text-muted">{stop.from} – {stop.to}</td>
                <td className="px-5 py-3 text-right">
                  <button type="button" onClick={() => setEditing(stop)} className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-muted hover:bg-gray-100 hover:text-brand-600 dark:hover:bg-gray-800" aria-label={t('common.edit')}>
                    <IconBase name="edit" size={16} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <ModalBase open={editing !== null} onClose={() => setEditing(null)} title={editing ? t('locationAdmin.editTitle', { day: t(`days.${editing.day}`) }) : ''}>
        {editing && (
          <Formik
            initialValues={{ place: editing.place, area: editing.area, from: editing.from, to: editing.to, mapLabel: editing.mapLabel }}
            onSubmit={(values, { setSubmitting }) => {
              updateStop(editing.id, values)
              notify(t('locationAdmin.saved'))
              setSubmitting(false)
              setEditing(null)
            }}
          >
            <Form className="space-y-4">
              <TextField name="place" label={t('locationAdmin.columns.place')} />
              <TextField name="area" label={t('locationAdmin.columns.area')} />
              <div className="grid grid-cols-2 gap-4">
                <TextField name="from" label={t('locationAdmin.from')} />
                <TextField name="to" label={t('locationAdmin.to')} />
              </div>
              <TextField name="mapLabel" label={t('locationAdmin.mapLabel')} />
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setEditing(null)} className="rounded-lg border border-themed px-4 py-2 text-sm font-medium text-body hover:bg-gray-50 dark:hover:bg-gray-800">
                  {t('common.cancel')}
                </button>
                <button type="submit" className="rounded-lg bg-brand-500 px-4 py-2 text-sm font-medium text-white hover:bg-brand-600">
                  {t('common.save')}
                </button>
              </div>
            </Form>
          </Formik>
        )}
      </ModalBase>
    </>
  )
}
