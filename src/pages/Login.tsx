import { useState } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { Sparkles } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { Link, useLocation, useNavigate } from 'react-router'
import { toast } from 'sonner'
import { z } from 'zod'
import { DEMO_CREDENTIALS } from '@/api/auth'
import { AuthLayout } from '@/components/layout/AuthLayout'
import { Button } from '@/components/ui/Button'
import { Field } from '@/components/ui/Field'
import { useAuthStore } from '@/store/authStore'

const schema = z.object({
  username: z.string().trim().min(1, 'Enter your username or email'),
  password: z.string().min(1, 'Enter your password'),
})
type FormValues = z.infer<typeof schema>

export default function Login() {
  const login = useAuthStore((s) => s.login)
  const navigate = useNavigate()
  const location = useLocation()
  const from = (location.state as { from?: string } | null)?.from ?? '/'
  const [demoLoading, setDemoLoading] = useState(false)

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({ resolver: zodResolver(schema) })

  const finish = (name: string) => {
    toast.success(`Welcome back, ${name}!`)
    navigate(from, { replace: true })
  }

  const onSubmit = async (values: FormValues) => {
    try {
      const user = await login(values.username, values.password)
      finish(user.firstName)
    } catch (e) {
      setError('root', { message: (e as Error).message })
    }
  }

  const signInDemo = async () => {
    setDemoLoading(true)
    try {
      const user = await login(DEMO_CREDENTIALS.username, DEMO_CREDENTIALS.password)
      finish(user.firstName)
    } catch {
      setError('root', { message: 'Demo login failed. Check your internet connection and try again.' })
    } finally {
      setDemoLoading(false)
    }
  }

  return (
    <AuthLayout title="Sign in to Cartly" subtitle="Welcome back! Sign in to continue shopping.">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        {errors.root && (
          <div role="alert" className="rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:bg-rose-500/10 dark:text-rose-300">
            {errors.root.message}
          </div>
        )}
        <Field label="Username or email" autoComplete="username" autoFocus {...register('username')} error={errors.username?.message} />
        <Field label="Password" type="password" autoComplete="current-password" {...register('password')} error={errors.password?.message} />
        <Button type="submit" className="w-full" size="lg" loading={isSubmitting}>
          Sign in
        </Button>
      </form>

      <div className="my-6 flex items-center gap-3 text-xs text-slate-400">
        <span className="h-px flex-1 bg-slate-200 dark:bg-slate-800" /> OR <span className="h-px flex-1 bg-slate-200 dark:bg-slate-800" />
      </div>

      <Button variant="outline" size="lg" className="w-full" onClick={signInDemo} loading={demoLoading}>
        <Sparkles className="size-4 text-brand-600" /> Use demo account
      </Button>
      <p className="mt-2 text-center text-xs text-slate-500">
        Signs in as <code className="font-mono">{DEMO_CREDENTIALS.username}</code> from the DummyJSON test API.
      </p>

      <p className="mt-8 text-center text-sm text-slate-600 dark:text-slate-400">
        New to Cartly?{' '}
        <Link to="/register" state={location.state} className="font-semibold text-brand-600 hover:underline">
          Create a profile
        </Link>
      </p>
    </AuthLayout>
  )
}
