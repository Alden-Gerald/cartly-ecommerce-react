import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { Button } from '@/components/ui/Button'
import { Field } from '@/components/ui/Field'
import type { Address } from '@/types/cart'

const schema = z.object({
  label: z.string().trim().min(2, 'e.g. Home or Office').max(30, 'At most 30 characters'),
  recipient: z.string().trim().min(3, 'Enter the recipient name'),
  phone: z.string().trim().regex(/^(\+62|62|0)8[0-9]{7,12}$/, 'Enter a valid Indonesian mobile number, e.g. 081234567890'),
  street: z.string().trim().min(10, 'Enter the street, house number and district'),
  city: z.string().trim().min(3, 'Enter a city or regency'),
  province: z.string().trim().min(3, 'Enter a province'),
  postalCode: z.string().trim().regex(/^[0-9]{5}$/, 'Postal code has 5 digits'),
  note: z.string().trim().max(100, 'At most 100 characters').optional(),
  makePrimary: z.boolean(),
})
export type AddressFormValues = z.infer<typeof schema>

interface AddressFormProps {
  initial?: Partial<Address>
  /** Hide the "make main address" checkbox (e.g. for the very first address). */
  hidePrimaryToggle?: boolean
  submitLabel?: string
  onSubmit: (values: Omit<Address, 'id'>, makePrimary: boolean) => void
  onCancel?: () => void
}

export function AddressForm({ initial, hidePrimaryToggle, submitLabel = 'Save address', onSubmit, onCancel }: AddressFormProps) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<AddressFormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      label: initial?.label ?? 'Home',
      recipient: initial?.recipient ?? '',
      phone: initial?.phone ?? '',
      street: initial?.street ?? '',
      city: initial?.city ?? '',
      province: initial?.province ?? '',
      postalCode: initial?.postalCode ?? '',
      note: initial?.note ?? '',
      makePrimary: false,
    },
  })

  const submit = ({ makePrimary, note, ...values }: AddressFormValues) =>
    onSubmit({ ...values, note: note || undefined }, makePrimary)

  return (
    <form onSubmit={handleSubmit(submit)} noValidate className="grid gap-4 sm:grid-cols-2">
      <Field label="Address label" placeholder="Home, Office…" {...register('label')} error={errors.label?.message} />
      <Field label="Recipient name" autoComplete="name" {...register('recipient')} error={errors.recipient?.message} />
      <Field
        className="sm:col-span-2"
        label="Phone number"
        type="tel"
        inputMode="tel"
        autoComplete="tel"
        placeholder="081234567890"
        {...register('phone')}
        error={errors.phone?.message}
      />
      <Field
        className="sm:col-span-2"
        label="Street address"
        autoComplete="street-address"
        placeholder="Street name, house number, RT/RW, district"
        {...register('street')}
        error={errors.street?.message}
      />
      <Field label="City / regency" autoComplete="address-level2" {...register('city')} error={errors.city?.message} />
      <Field label="Province" autoComplete="address-level1" {...register('province')} error={errors.province?.message} />
      <Field label="Postal code" inputMode="numeric" autoComplete="postal-code" {...register('postalCode')} error={errors.postalCode?.message} />
      <Field label="Note for courier (optional)" placeholder="e.g. Green gate, next to the mosque" {...register('note')} error={errors.note?.message} />
      {!hidePrimaryToggle && (
        <label className="flex items-center gap-2.5 text-sm text-slate-600 sm:col-span-2 dark:text-slate-400">
          <input type="checkbox" className="size-4 accent-brand-600" {...register('makePrimary')} />
          Set as main address
        </label>
      )}
      <div className="flex gap-2 sm:col-span-2">
        <Button type="submit">{submitLabel}</Button>
        {onCancel && (
          <Button variant="ghost" onClick={onCancel}>
            Cancel
          </Button>
        )}
      </div>
    </form>
  )
}
