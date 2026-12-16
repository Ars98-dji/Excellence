import { lazy, Suspense, useEffect } from 'react';
import MadeByBanner from './components/MadeByBanner';
import { Navigate, Outlet, Route, Routes, useLocation } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import PublicLayout from '@/components/layout/PublicLayout';
import { useUser } from '@/hooks/useAuth';
import Home from '@/pages/public/Home';

const Menu = lazy(() => import('@/pages/public/Menu'));
const Checkout = lazy(() => import('@/pages/public/Checkout'));
const Reserve = lazy(() => import('@/pages/public/Reserve'));
const OrderTracking = lazy(() => import('@/pages/public/OrderTracking'));
const ReservationTracking = lazy(() => import('@/pages/public/ReservationTracking'));
const DemoCheckout = lazy(() => import('@/pages/public/DemoCheckout'));
const Login = lazy(() => import('@/pages/public/Login'));
const ForgotPassword = lazy(() => import('@/pages/public/ForgotPassword'));
const ResetPassword = lazy(() => import('@/pages/public/ResetPassword'));
const NotFound = lazy(() => import('@/pages/public/NotFound'));

const DashboardLayout = lazy(() => import('@/components/layout/DashboardLayout'));
const Overview = lazy(() => import('@/pages/admin/Overview'));
const Orders = lazy(() => import('@/pages/admin/Orders'));
const Reservations = lazy(() => import('@/pages/admin/Reservations'));
const MenuEditor = lazy(() => import('@/pages/admin/MenuEditor'));
const Zones = lazy(() => import('@/pages/admin/Zones'));

export function PageLoader() {
    return (
        <div className="flex min-h-[50vh] items-center justify-center">
            <Loader2 className="size-6 animate-spin text-stone-400" aria-label="Loading" />
        </div>
    );
}

function ScrollToTop() {
    const { pathname, hash } = useLocation();
    useEffect(() => {
        if (hash) document.getElementById(hash.slice(1))?.scrollIntoView();
        else window.scrollTo(0, 0);
    }, [pathname, hash]);
    return null;
}

function RequireAuth() {
    const { data: user, isLoading } = useUser();
    const location = useLocation();
    if (isLoading) return <PageLoader />;
    if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
    return <Outlet />;
}

export default function App() {
    return (
        <>
            <ScrollToTop />
            <Suspense fallback={<PageLoader />}>
                <Routes>
                    <Route element={<PublicLayout />}>
                        <Route index element={<Home />} />
                        <Route path="menu" element={<Menu />} />
                        <Route path="checkout" element={<Checkout />} />
                        <Route path="reserve" element={<Reserve />} />
                        <Route path="order/:code" element={<OrderTracking />} />
                        <Route path="reservation/:code" element={<ReservationTracking />} />
                        <Route path="login" element={<Login />} />
                        <Route path="forgot-password" element={<ForgotPassword />} />
                        <Route path="reset-password" element={<ResetPassword />} />
                        <Route path="*" element={<NotFound />} />
                    </Route>

                    {/* Stand-in for the provider's payment page, no site chrome */}
                    <Route path="checkout/demo/:id" element={<DemoCheckout />} />

                    <Route element={<RequireAuth />}>
                        <Route path="dashboard" element={<DashboardLayout />}>
                            <Route index element={<Overview />} />
                            <Route path="orders" element={<Orders />} />
                            <Route path="reservations" element={<Reservations />} />
                            <Route path="menu" element={<MenuEditor />} />
                            <Route path="zones" element={<Zones />} />
                        </Route>
                    </Route>
                </Routes>
            </Suspense>
            <MadeByBanner siteName="L'Excellence" hideOn={/^\/checkout/} besideChat />
        </>
    );
}
