import { lazy, Suspense } from 'react'
import { createBrowserRouter, Outlet, RouterProvider } from 'react-router'
import { Toaster } from 'sonner'
import { Layout } from '@/components/layout/Layout'
import { GuestRoute, ProtectedRoute } from '@/components/ProtectedRoute'
import Login from '@/pages/Login'
import Register from '@/pages/Register'
import Home from '@/pages/Home'
import NotFound from '@/pages/NotFound'
import { useThemeStore } from '@/store/themeStore'

// Less-visited pages are split into their own chunks.
const Products = lazy(() => import('@/pages/Products'))
const ProductDetail = lazy(() => import('@/pages/ProductDetail'))
const Cart = lazy(() => import('@/pages/Cart'))
const Checkout = lazy(() => import('@/pages/Checkout'))
const OrderSuccess = lazy(() => import('@/pages/OrderSuccess'))
const Wishlist = lazy(() => import('@/pages/Wishlist'))
const Profile = lazy(() => import('@/pages/Profile'))

function PageFallback() {
  return (
    <div className="grid place-items-center py-32" role="status" aria-label="Loading page">
      <span className="size-8 animate-spin rounded-full border-4 border-brand-600 border-t-transparent" />
    </div>
  )
}

const router = createBrowserRouter([
  {
    element: <GuestRoute />,
    children: [
      { path: '/login', element: <Login /> },
      { path: '/register', element: <Register /> },
    ],
  },
  {
    element: <ProtectedRoute />,
    children: [
      {
        element: <Layout />,
        children: [
          {
            element: (
              <Suspense fallback={<PageFallback />}>
                <Outlet />
              </Suspense>
            ),
            children: [
              { path: '/', element: <Home /> },
              { path: '/products', element: <Products /> },
              { path: '/products/:id', element: <ProductDetail /> },
              { path: '/cart', element: <Cart /> },
              { path: '/checkout', element: <Checkout /> },
              { path: '/order-success/:orderId', element: <OrderSuccess /> },
              { path: '/wishlist', element: <Wishlist /> },
              { path: '/profile', element: <Profile /> },
              { path: '*', element: <NotFound /> },
            ],
          },
        ],
      },
    ],
  },
])

export default function App() {
  const theme = useThemeStore((s) => s.theme)
  return (
    <>
      <RouterProvider router={router} />
      <Toaster position="bottom-right" richColors closeButton theme={theme} />
    </>
  )
}
