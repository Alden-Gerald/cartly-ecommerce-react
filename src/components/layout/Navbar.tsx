import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Heart, LogOut, MapPin, Menu, Moon, Package, Search, ShoppingCart, Sun, User as UserIcon, X } from 'lucide-react'
import { Link, NavLink, useLocation, useNavigate, useSearchParams } from 'react-router'
import { useCart, useIsSignedIn, useWishlist } from '@/hooks/useShop'
import { useSignOut } from '@/hooks/useSignOut'
import { cn } from '@/lib/utils'
import { useAuthStore } from '@/store/authStore'
import { useThemeStore } from '@/store/themeStore'
import type { User } from '@/types/user'
import { buttonClass } from '../ui/buttonClass'
import { Avatar } from '../ui/misc'
import { Logo } from './Logo'

const links = [
  { to: '/', label: 'Home', end: true },
  { to: '/products', label: 'Shop' },
  { to: '/products?sort=rating-desc', label: 'Top rated' },
]

function SearchBar(props: { className?: string; onDone?: () => void }) {
  const [params] = useSearchParams()
  const q = params.get('q') ?? ''
  // Remount when the URL query changes so the input always mirrors it.
  return <SearchInput key={q} initial={q} {...props} />
}

function SearchInput({ initial, className, onDone }: { initial: string; className?: string; onDone?: () => void }) {
  const navigate = useNavigate()
  const [value, setValue] = useState(initial)

  const submit = (e: FormEvent) => {
    e.preventDefault()
    const q = value.trim()
    navigate(q ? `/products?q=${encodeURIComponent(q)}` : '/products')
    onDone?.()
  }

  return (
    <form role="search" onSubmit={submit} className={cn('relative', className)}>
      <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-slate-400" aria-hidden />
      <input
        type="search"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder="Search products, brands…"
        aria-label="Search products"
        className="h-10 w-full rounded-full border border-slate-200 bg-slate-100 pr-4 pl-10 text-sm transition placeholder:text-slate-400 focus:border-brand-500 focus:bg-white focus:outline-none dark:border-slate-800 dark:bg-slate-900 dark:focus:bg-slate-900"
      />
    </form>
  )
}

function CountBadge({ count }: { count: number }) {
  if (!count) return null
  return (
    <span className="absolute -top-1 -right-1 grid min-w-5 place-items-center rounded-full bg-rose-500 px-1 text-[11px] leading-5 font-bold text-white">
      {count > 99 ? '99+' : count}
    </span>
  )
}

function SignInButtons() {
  const location = useLocation()
  const here = location.pathname + location.search
  return (
    <div className="flex items-center gap-2">
      <Link to="/login" state={{ from: here }} className={buttonClass('outline', 'sm', 'border-brand-600! text-brand-600! dark:text-brand-100!')}>
        Sign in
      </Link>
      <Link to="/register" state={{ from: here }} className={buttonClass('primary', 'sm', 'hidden sm:inline-flex')}>
        Sign up
      </Link>
    </div>
  )
}

function UserMenu() {
  const user = useAuthStore((s) => s.user)
  if (!user) return <SignInButtons />
  return <AccountMenu user={user} />
}

function AccountMenu({ user }: { user: User }) {
  const signOut = useSignOut()
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  const fullName = `${user.firstName} ${user.lastName}`.trim()

  useEffect(() => {
    if (!open) return
    const close = (e: MouseEvent | KeyboardEvent) => {
      if (e instanceof KeyboardEvent ? e.key === 'Escape' : !ref.current?.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', close)
    document.addEventListener('keydown', close)
    return () => {
      document.removeEventListener('mousedown', close)
      document.removeEventListener('keydown', close)
    }
  }, [open])

  const item = 'flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm hover:bg-slate-100 dark:hover:bg-slate-800'

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-haspopup="menu"
        aria-label="Account menu"
        className="rounded-full ring-brand-500 transition hover:ring-2"
      >
        <Avatar name={fullName} src={user.image} className="size-9 text-sm" />
      </button>
      {open && (
        <div
          role="menu"
          className="absolute right-0 z-50 mt-2 w-60 rounded-2xl border border-slate-200 bg-white p-2 shadow-xl dark:border-slate-800 dark:bg-slate-900"
        >
          <div className="border-b border-slate-100 px-3 pt-1 pb-3 dark:border-slate-800">
            <p className="truncate text-sm font-semibold">{fullName}</p>
            <p className="truncate text-xs text-slate-500">{user.email}</p>
          </div>
          <div className="pt-2" onClick={() => setOpen(false)}>
            <Link role="menuitem" to="/profile" className={item}>
              <UserIcon className="size-4" /> My profile
            </Link>
            <Link role="menuitem" to="/profile#addresses" className={item}>
              <MapPin className="size-4" /> Addresses
            </Link>
            <Link role="menuitem" to="/profile#orders" className={item}>
              <Package className="size-4" /> My orders
            </Link>
            <Link role="menuitem" to="/wishlist" className={item}>
              <Heart className="size-4" /> Wishlist
            </Link>
            <button
              role="menuitem"
              type="button"
              className={cn(item, 'text-rose-600')}
              onClick={signOut}
            >
              <LogOut className="size-4" /> Sign out
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

export function Navbar() {
  const { count } = useCart()
  const wishlist = useWishlist()
  const { theme, toggle } = useThemeStore()
  const signedIn = useIsSignedIn()
  const [mobileOpen, setMobileOpen] = useState(false)
  const location = useLocation()
  const [lastLocationKey, setLastLocationKey] = useState(location.key)
  if (lastLocationKey !== location.key) {
    setLastLocationKey(location.key)
    setMobileOpen(false)
  }

  const iconBtn = 'relative grid size-10 place-items-center rounded-full text-slate-700 transition hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/85 backdrop-blur-lg dark:border-slate-800/80 dark:bg-slate-950/85">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-4 px-4 sm:px-6">
        <button type="button" className={cn(iconBtn, 'md:hidden')} onClick={() => setMobileOpen((o) => !o)} aria-label="Toggle menu" aria-expanded={mobileOpen}>
          {mobileOpen ? <X className="size-5" /> : <Menu className="size-5" />}
        </button>
        <Logo />
        <nav className="ml-4 hidden items-center gap-1 md:flex" aria-label="Main">
          {links.map((l) => (
            <NavLink
              key={l.label}
              to={l.to}
              end={l.end}
              className={({ isActive }) =>
                cn(
                  'rounded-full px-3 py-1.5 text-sm font-medium transition',
                  isActive && !l.to.includes('?')
                    ? 'bg-brand-50 text-brand-700 dark:bg-brand-500/15 dark:text-brand-100'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white',
                )
              }
            >
              {l.label}
            </NavLink>
          ))}
        </nav>
        <SearchBar className="ml-auto hidden w-full max-w-sm lg:block" />
        <div className="ml-auto flex items-center gap-1 lg:ml-2">
          <button type="button" className={iconBtn} onClick={toggle} aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}>
            {theme === 'dark' ? <Sun className="size-5" /> : <Moon className="size-5" />}
          </button>
          <Link to="/wishlist" className={cn(iconBtn, 'hidden sm:grid')} aria-label={`Wishlist, ${wishlist.items.length} items`}>
            <Heart className="size-5" />
            <CountBadge count={wishlist.items.length} />
          </Link>
          <Link to="/cart" className={iconBtn} aria-label={`Cart, ${count} items`}>
            <ShoppingCart className="size-5" />
            <CountBadge count={count} />
          </Link>
          <div className="ml-1">
            <UserMenu />
          </div>
        </div>
      </div>

      {mobileOpen && (
        <div className="border-t border-slate-200 px-4 pt-3 pb-4 md:hidden dark:border-slate-800">
          <SearchBar onDone={() => setMobileOpen(false)} />
          <nav className="mt-3 grid gap-1" aria-label="Mobile">
            {[...links, { to: '/wishlist', label: 'Wishlist', end: false }, ...(signedIn ? [{ to: '/profile', label: 'Profile', end: false }] : [])].map((l) => (
              <Link key={l.label} to={l.to} className="rounded-lg px-3 py-2.5 text-sm font-medium hover:bg-slate-100 dark:hover:bg-slate-800">
                {l.label}
              </Link>
            ))}
          </nav>
        </div>
      )}
      <div className="hidden border-t border-slate-200 px-4 py-2 sm:px-6 md:block lg:hidden dark:border-slate-800">
        <SearchBar className="mx-auto max-w-7xl" />
      </div>
    </header>
  )
}
