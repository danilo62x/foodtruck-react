import { useMemo, useState } from 'react'
import { createColumnHelper } from '@tanstack/react-table'
import { Formik, Form } from 'formik'
import * as Yup from 'yup'
import { useTranslation } from 'react-i18next'
import { usePageTitle } from '@/hooks/usePageTitle'
import { useShopStore } from '@/stores/shop'
import { useUiStore } from '@/stores/ui'
import { CATEGORIES } from '@/data/categories'
import { formatCurrency } from '@/lib/format'
import type { CategoryId, MenuItem } from '@/data/types'
import PageHeader from '@/components/app/PageHeader'
import DataTable from '@/components/ui/DataTable'
import ModalBase from '@/components/ui/ModalBase'
import SwitchToggle from '@/components/ui/SwitchToggle'
import Badge from '@/components/ui/Badge'
import IconBase from '@/components/ui/IconBase'
import { TextField, SelectField } from '@/components/ui/FormikField'

const col = createColumnHelper<MenuItem>()

export default function MenuAdminPage() {
  const { t, i18n } = useTranslation()
  usePageTitle(t('manage.title'))
  const items = useShopStore((s) => s.items)
  const addItem = useShopStore((s) => s.addItem)
  const updateItem = useShopStore((s) => s.updateItem)
  const toggleAvailable = useShopStore((s) => s.toggleAvailable)
  const toggleSoldOut = useShopStore((s) => s.toggleSoldOut)
  const removeItem = useShopStore((s) => s.removeItem)
  const notify = useUiStore((s) => s.notifySuccess)

  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<MenuItem | null>(null)

  function openCreate() {
    setEditing(null)
    setModalOpen(true)
  }
  function openEdit(item: MenuItem) {
    setEditing(item)
    setModalOpen(true)
  }

  const columns = useMemo(
    () => [
      col.accessor('slug', {
        header: () => t('manage.columns.name'),
        cell: (info) => {
          const item = info.row.original
          return (
            <div className="flex items-center gap-3">
              <img src={item.image} alt="" className="h-10 w-10 rounded-lg object-cover" />
              <span className="font-medium text-heading">{t(`menu.items.${item.slug}.name`)}</span>
            </div>
          )
        },
      }),
      col.accessor('category', {
        header: () => t('manage.columns.category'),
        cell: (info) => <span className="text-muted">{t(`categories.${info.getValue()}`)}</span>,
      }),
      col.accessor('price', {
        header: () => t('manage.columns.price'),
        cell: (info) => <span className="font-medium text-heading">{formatCurrency(info.getValue(), i18n.language)}</span>,
      }),
      col.accessor('available', {
        header: () => t('manage.columns.status'),
        cell: (info) => {
          const item = info.row.original
          if (item.soldOut) return <Badge color="warning" dot>{t('manage.soldOut')}</Badge>
          return (
            <Badge color={item.available ? 'success' : 'gray'} dot>
              {item.available ? t('manage.available') : t('manage.unavailable')}
            </Badge>
          )
        },
      }),
      col.display({
        id: 'actions',
        header: () => t('manage.columns.actions'),
        cell: (info) => {
          const item = info.row.original
          return (
            <div className="flex items-center gap-1">
              <SwitchToggle size="sm" checked={item.available} onChange={() => toggleAvailable(item.id)} />
              <button
                type="button"
                onClick={() => {
                  toggleSoldOut(item.id)
                  notify(item.soldOut ? t('manage.backInStock') : t('manage.markedSoldOut'))
                }}
                title={t('manage.toggleSoldOut')}
                className={`ml-1 flex h-8 w-8 items-center justify-center rounded-lg ${
                  item.soldOut ? 'text-warning-600' : 'text-muted hover:bg-gray-100 dark:hover:bg-gray-800'
                }`}
              >
                <IconBase name="flame" size={16} />
              </button>
              <button type="button" onClick={() => openEdit(item)} className="flex h-8 w-8 items-center justify-center rounded-lg text-muted hover:bg-gray-100 hover:text-brand-600 dark:hover:bg-gray-800" aria-label={t('common.edit')}>
                <IconBase name="edit" size={16} />
              </button>
              <button
                type="button"
                onClick={() => {
                  removeItem(item.id)
                  notify(t('manage.removed'))
                }}
                className="flex h-8 w-8 items-center justify-center rounded-lg text-muted hover:bg-error-50 hover:text-error-500 dark:hover:bg-error-500/10"
                aria-label={t('common.delete')}
              >
                <IconBase name="trash" size={16} />
              </button>
            </div>
          )
        },
      }),
    ],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [t, i18n.language]
  )

  const schema = Yup.object({
    name: Yup.string().required(t('manage.errors.name')),
    price: Yup.number().min(0, t('manage.errors.price')).required(t('manage.errors.price')),
  })

  return (
    <>
      <PageHeader
        title={t('manage.title')}
        subtitle={t('manage.subtitle')}
        action={
          <button type="button" onClick={openCreate} className="flex h-10 items-center gap-2 rounded-lg bg-brand-500 px-4 text-sm font-medium text-white transition hover:bg-brand-600">
            <IconBase name="plus" size={16} /> {t('manage.new')}
          </button>
        }
      />

      <DataTable columns={columns} data={items} pageSize={8} />

      <ModalBase open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? t('manage.editTitle') : t('manage.newTitle')}>
        <Formik
          initialValues={{
            name: editing ? t(`menu.items.${editing.slug}.name`) : '',
            category: (editing?.category ?? 'burgers') as CategoryId,
            price: editing?.price ?? 0,
            available: editing?.available ?? true,
          }}
          validationSchema={schema}
          onSubmit={(values, { setSubmitting }) => {
            if (editing) {
              updateItem(editing.id, { category: values.category, price: Number(values.price), available: values.available })
              notify(t('manage.updated'))
            } else {
              addItem({
                slug: values.name.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, ''),
                category: values.category,
                price: Number(values.price),
                tags: [],
                available: values.available,
              })
              notify(t('manage.created'))
            }
            setSubmitting(false)
            setModalOpen(false)
          }}
        >
          {({ values, setFieldValue }) => (
            <Form className="space-y-4">
              <TextField name="name" label={t('manage.columns.name')} placeholder={t('manage.namePlaceholder')} />
              <div className="grid grid-cols-2 gap-4">
                <SelectField name="category" label={t('manage.columns.category')}>
                  {CATEGORIES.map((c) => (
                    <option key={c.id} value={c.id}>{t(`categories.${c.id}`)}</option>
                  ))}
                </SelectField>
                <TextField name="price" label={t('manage.columns.price')} type="number" min={0} step="0.5" />
              </div>
              <div className="flex items-center justify-between rounded-lg border border-themed px-3 py-2.5">
                <span className="text-sm text-body">{t('manage.availableToggle')}</span>
                <SwitchToggle checked={values.available} onChange={(v) => setFieldValue('available', v)} />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setModalOpen(false)} className="rounded-lg border border-themed px-4 py-2 text-sm font-medium text-body hover:bg-gray-50 dark:hover:bg-gray-800">
                  {t('common.cancel')}
                </button>
                <button type="submit" className="rounded-lg bg-brand-500 px-4 py-2 text-sm font-medium text-white hover:bg-brand-600">
                  {editing ? t('common.save') : t('manage.create')}
                </button>
              </div>
            </Form>
          )}
        </Formik>
      </ModalBase>
    </>
  )
}
