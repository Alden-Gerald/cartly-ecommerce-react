import { Link } from 'react-router'
import { buttonClass } from '@/components/ui/buttonClass'

export default function NotFound() {
  return (
    <div className="flex flex-col items-center py-20 text-center">
      <p className="text-7xl font-extrabold text-brand-600">404</p>
      <h1 className="mt-4 text-2xl font-bold">Page not found</h1>
      <p className="mt-2 text-slate-500">The page or product you're looking for doesn't exist.</p>
      <Link to="/" className={buttonClass('primary', 'lg', 'mt-8')}>
        Back to home
      </Link>
    </div>
  )
}
