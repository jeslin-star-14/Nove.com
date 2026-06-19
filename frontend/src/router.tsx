import React, { Suspense, lazy } from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import { PageLoader } from '@/components/ui/Spinner'
import { AdminRoute, SellerRoute, CustomerRoute, GuestRoute } from '@/lib/routeGuards'

// ─── Layouts ─────────────────────────────────────────────────────────────────
import { PublicLayout }   from '@/components/layout/Public/PublicLayout'
import { AdminLayout }    from '@/components/layout/Admin/AdminLayout'
import { SellerLayout }   from '@/components/layout/Seller/SellerLayout'
import { CustomerLayout } from '@/components/layout/Customer/CustomerLayout'

// ─── Admin pages (lazy) ───────────────────────────────────────────────────────
const AdminDashboardPage    = lazy(() => import('@/pages/admin/AdminDashboardPage'))
const AdminSellersPage      = lazy(() => import('@/pages/admin/AdminSellersPage'))
const AdminSellerDetailPage = lazy(() => import('@/pages/admin/AdminSellerDetailPage'))
const AdminApprovalsPage    = lazy(() => import('@/pages/admin/AdminApprovalsPage'))
const AdminCustomersPage    = lazy(() => import('@/pages/admin/AdminCustomersPage'))
const AdminOrdersPage       = lazy(() => import('@/pages/admin/AdminOrdersPage'))
const AdminCategoriesPage   = lazy(() => import('@/pages/admin/AdminCategoriesPage'))
const AdminBannersPage      = lazy(() => import('@/pages/admin/AdminBannersPage'))
const AdminSubscriptionsPage = lazy(() => import('@/pages/admin/AdminSubscriptionsPage'))
const AdminReportsPage      = lazy(() => import('@/pages/admin/AdminReportsPage'))
const AdminSettingsPage     = lazy(() => import('@/pages/admin/AdminSettingsPage'))

// ─── Seller pages (lazy) ─────────────────────────────────────────────────────
const SellerDashboardPage    = lazy(() => import('@/pages/seller/SellerDashboardPage'))
const SellerProductsPage     = lazy(() => import('@/pages/seller/SellerProductsPage'))
const AddProductPage         = lazy(() => import('@/pages/seller/AddProductPage'))
const EditProductPage        = lazy(() => import('@/pages/seller/EditProductPage'))
const SellerOrdersPage       = lazy(() => import('@/pages/seller/SellerOrdersPage'))
const SellerOrderDetailPage  = lazy(() => import('@/pages/seller/SellerOrderDetailPage'))
const SellerProfilePage      = lazy(() => import('@/pages/seller/SellerProfilePage'))
const SellerAnalyticsPage    = lazy(() => import('@/pages/seller/SellerAnalyticsPage'))
const SellerSubscriptionPage = lazy(() => import('@/pages/seller/SellerSubscriptionPage'))

// ─── Customer pages (lazy) ───────────────────────────────────────────────────
const CustomerDashboardPage = lazy(() => import('@/pages/customer/CustomerDashboardPage'))
const CartPage              = lazy(() => import('@/pages/customer/CartPage'))
const CheckoutPage          = lazy(() => import('@/pages/customer/CheckoutPage'))
const OrderSuccessPage      = lazy(() => import('@/pages/customer/OrderSuccessPage'))
const OrdersPage            = lazy(() => import('@/pages/customer/OrdersPage'))
const OrderDetailPage       = lazy(() => import('@/pages/customer/OrderDetailPage'))
const WishlistPage          = lazy(() => import('@/pages/customer/WishlistPage'))
const ProfilePage           = lazy(() => import('@/pages/customer/ProfilePage'))
const AddressesPage         = lazy(() => import('@/pages/customer/AddressesPage'))
const ReviewsPage           = lazy(() => import('@/pages/customer/ReviewsPage'))

// ─── Public pages (lazy) ─────────────────────────────────────────────────────
const HomePage             = lazy(() => import('@/pages/public/HomePage'))
const ProductListPage      = lazy(() => import('@/pages/public/ProductListPage'))
const ProductDetailPage    = lazy(() => import('@/pages/public/ProductDetailPage'))
const ShopPage             = lazy(() => import('@/pages/public/ShopPage'))
const SearchResultsPage    = lazy(() => import('@/pages/public/SearchResultsPage'))
const LoginPage            = lazy(() => import('@/pages/public/LoginPage'))
const RegisterPage         = lazy(() => import('@/pages/public/RegisterPage'))
const SellerRegisterPage   = lazy(() => import('@/pages/public/SellerRegisterPage'))
const ForgotPasswordPage   = lazy(() => import('@/pages/public/ForgotPasswordPage'))
const ResetPasswordPage    = lazy(() => import('@/pages/public/ResetPasswordPage'))
const EmailVerifyPage      = lazy(() => import('@/pages/public/EmailVerifyPage'))

const Wrap = ({ children }: { children: React.ReactNode }) => (
  <Suspense fallback={<PageLoader />}>{children}</Suspense>
)

export function AppRouter() {
  return (
    <Routes>
      {/* ── Public ── */}
      <Route element={<PublicLayout />}>
        <Route index element={<Wrap><HomePage /></Wrap>} />
        <Route path="products"          element={<Wrap><ProductListPage /></Wrap>} />
        <Route path="products/:id"      element={<Wrap><ProductDetailPage /></Wrap>} />
        <Route path="shops/:id"         element={<Wrap><ShopPage /></Wrap>} />
        <Route path="search"            element={<Wrap><SearchResultsPage /></Wrap>} />
        <Route path="login"             element={<GuestRoute><Wrap><LoginPage /></Wrap></GuestRoute>} />
        <Route path="register"          element={<GuestRoute><Wrap><RegisterPage /></Wrap></GuestRoute>} />
        <Route path="seller/register"   element={<GuestRoute><Wrap><SellerRegisterPage /></Wrap></GuestRoute>} />
        <Route path="forgot-password"   element={<GuestRoute><Wrap><ForgotPasswordPage /></Wrap></GuestRoute>} />
        <Route path="reset-password"    element={<Wrap><ResetPasswordPage /></Wrap>} />
        <Route path="verify-email"      element={<Wrap><EmailVerifyPage /></Wrap>} />
      </Route>

      {/* ── Admin ── */}
      <Route path="admin" element={<AdminRoute><AdminLayout /></AdminRoute>}>
        <Route index               element={<Wrap><AdminDashboardPage /></Wrap>} />
        <Route path="sellers"      element={<Wrap><AdminSellersPage /></Wrap>} />
        <Route path="sellers/approvals" element={<Wrap><AdminApprovalsPage /></Wrap>} />
        <Route path="sellers/:id"  element={<Wrap><AdminSellerDetailPage /></Wrap>} />
        <Route path="customers"    element={<Wrap><AdminCustomersPage /></Wrap>} />
        <Route path="orders"       element={<Wrap><AdminOrdersPage /></Wrap>} />
        <Route path="categories"   element={<Wrap><AdminCategoriesPage /></Wrap>} />
        <Route path="banners"      element={<Wrap><AdminBannersPage /></Wrap>} />
        <Route path="subscriptions" element={<Wrap><AdminSubscriptionsPage /></Wrap>} />
        <Route path="reports"      element={<Wrap><AdminReportsPage /></Wrap>} />
        <Route path="settings"     element={<Wrap><AdminSettingsPage /></Wrap>} />
      </Route>

      {/* ── Seller ── */}
      <Route path="seller" element={<SellerRoute><SellerLayout /></SellerRoute>}>
        <Route index                    element={<Wrap><SellerDashboardPage /></Wrap>} />
        <Route path="products"          element={<Wrap><SellerProductsPage /></Wrap>} />
        <Route path="products/new"      element={<Wrap><AddProductPage /></Wrap>} />
        <Route path="products/:id/edit" element={<Wrap><EditProductPage /></Wrap>} />
        <Route path="orders"            element={<Wrap><SellerOrdersPage /></Wrap>} />
        <Route path="orders/:id"        element={<Wrap><SellerOrderDetailPage /></Wrap>} />
        <Route path="analytics"         element={<Wrap><SellerAnalyticsPage /></Wrap>} />
        <Route path="profile"           element={<Wrap><SellerProfilePage /></Wrap>} />
        <Route path="subscription"      element={<Wrap><SellerSubscriptionPage /></Wrap>} />
      </Route>

      {/* ── Customer ── */}
      <Route path="customer" element={<CustomerRoute><CustomerLayout /></CustomerRoute>}>
        <Route index                 element={<Wrap><CustomerDashboardPage /></Wrap>} />
        <Route path="cart"           element={<Wrap><CartPage /></Wrap>} />
        <Route path="checkout"       element={<Wrap><CheckoutPage /></Wrap>} />
        <Route path="order-success"  element={<Wrap><OrderSuccessPage /></Wrap>} />
        <Route path="orders"         element={<Wrap><OrdersPage /></Wrap>} />
        <Route path="orders/:id"     element={<Wrap><OrderDetailPage /></Wrap>} />
        <Route path="wishlist"       element={<Wrap><WishlistPage /></Wrap>} />
        <Route path="profile"        element={<Wrap><ProfilePage /></Wrap>} />
        <Route path="addresses"      element={<Wrap><AddressesPage /></Wrap>} />
        <Route path="reviews"        element={<Wrap><ReviewsPage /></Wrap>} />
      </Route>

      {/* ── Fallback ── */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}