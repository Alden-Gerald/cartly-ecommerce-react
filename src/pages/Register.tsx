import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { Link, useLocation, useNavigate } from 'react-router'
import { toast } from 'sonner'
import { z } from 'zod'
import { AuthLayout } from '@/components/layout/AuthLayout'
import { Button } from '@/components/ui/Button'
import { Field } from '@/components/ui/Field'
import { mergeGuestDataInto } from '@/hooks/useShop'
import { useAuthStore } from '@/store/authStore'

const schema = z
  .object({
    firstName: z.string().trim().min(2, 'At least 2 characters'),
    lastName: z.string().trim().min(1, 'Required'),
    username: z
      .string()
      .trim()
      .min(3, 'At least 3 characters')
      .max(20, 'At most 20 characters')
      .regex(/^[a-zA-Z0-9_.]+$/, 'Letters, numbers, dots and underscores only'),
    email: z.email('Enter a valid email'),
    phone: z
      .string()
      .trim()
      .regex(/^\+?[0-9\s-]{8,16}$/, 'Enter a valid phone number')
      .or(z.literal(''))
      .optional(),
    password: z
      .string()
      .min(8, 'At least 8 characters')
      .regex(/[A-Za-z]/, 'Include at least one letter')
      .regex(/[0-9]/, 'Include at least one number'),
    confirmPassword: z.string(),
    terms: z.boolean().refine((v) => v, 'Please accept to continue'),
  })
  .refine((v) => v.password === v.confirmPassword, {
    path: ['confirmPassword'],
    message: 'Passwords do not match',
  })
type FormValues = z.infer<typeof schema>

export default function Register() {
  const registerUser = useAuthStore((s) => s.register)
  const navigate = useNavigate()
  const location = useLocation()
  const from = (location.state as { from?: string } | null)?.from ?? '/'

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({ resolver: zodResolver(schema), defaultValues: { terms: false } })

  const onSubmit = async ({ confirmPassword: _c, terms: _t, ...values }: FormValues) => {
    try {
      const user = await registerUser(values)
      mergeGuestDataInto(user)
      toast.success(`Profile created. Welcome to Cartly, ${user.firstName}!`)
      navigate(from, { replace: true })
    } catch (e) {
      setError('root', { message: (e as Error).message })
    }
  }

  return (
    <AuthLayout title="Create your profile" subtitle="It takes less than a minute. Your profile is saved on this device.">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        {errors.root && (
          <div role="alert" className="rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:bg-rose-500/10 dark:text-rose-300">
            {errors.root.message}
          </div>
        )}
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="First name" autoComplete="given-name" autoFocus {...register('firstName')} error={errors.firstName?.message} />
          <Field label="Last name" autoComplete="family-name" {...register('lastName')} error={errors.lastName?.message} />
        </div>
        <Field label="Username" autoComplete="username" {...register('username')} error={errors.username?.message} />
        <Field label="Email" type="email" autoComplete="email" {...register('email')} error={errors.email?.message} />
        <Field
          label="Phone (optional)"
          type="tel"
          autoComplete="tel"
          {...register('phone')}
          error={errors.phone?.message}
        />
        <Field
          label="Password"
          type="password"
          autoComplete="new-password"
          {...register('password')}
          error={errors.password?.message}
          hint="8+ characters with letters and numbers."
        />
        <Field
          label="Confirm password"
          type="password"
          autoComplete="new-password"
          {...register('confirmPassword')}
          error={errors.confirmPassword?.message}
        />
        <div>
          <label className="flex items-start gap-2.5 text-sm text-slate-600 dark:text-slate-400">
            <input type="checkbox" className="mt-0.5 size-4 accent-brand-600" {...register('terms')} />
            I understand this is a portfolio demo and no real orders or payments are made.
          </label>
          {errors.terms && <p className="mt-1.5 text-xs text-rose-600">{errors.terms.message}</p>}
        </div>
        <Button type="submit" className="w-full" size="lg" loading={isSubmitting}>
          Create profile
        </Button>
      </form>

      <p className="mt-8 text-center text-sm text-slate-600 dark:text-slate-400">
        Already have an account?{' '}
        <Link to="/login" state={location.state} className="font-semibold text-brand-600 hover:underline">
          Sign in
        </Link>
      </p>
    </AuthLayout>
  )
}
