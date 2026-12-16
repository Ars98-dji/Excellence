import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { BookOpen, CalendarCheck, ChefHat, ExternalLink, LayoutDashboard, LogOut, MapPinned, Menu, X } from 'lucide-react';
import { api } from '@/lib/api';
import { cn } from '@/lib/format';
import { useLogout, useUser } from '@/hooks/useAuth';
import Logo from './Logo';
import LanguageSwitch from './LanguageSwitch';

const NAV = [
    { to: '/dashboard', key: 'overview', icon: LayoutDashboard, end: true },
    { to: '/dashboard/orders', key: 'orders', icon: ChefHat, badge: 'orders' },
    { to: '/dashboard/reservations', key: 'reservations', icon: CalendarCheck, badge: 'reservations' },
    { to: '/dashboard/menu', key: 'menu', icon: BookOpen },
    { to: '/dashboard/zones', key: 'zones', icon: MapPinned },
] as const;

/** New orders and today's confirmed bookings, polled so the team sees them without reloading. */
function useCounters() {
    return useQuery({
        queryKey: ['admin', 'counters'],
        queryFn: async () => (await api.get<{ orders: number; reservations: number }>('/admin/counters')).data,
        refetchInterval: 20_000,
    });
}

function Sidebar({ onNavigate }: { onNavigate?: () => void }) {
    const { t } = useTranslation();
    const { data: counters } = useCounters();

    return (
        <nav className="flex flex-col gap-0.5 p-3" aria-label="Dashboard">
            {NAV.map((item) => {
                const count = 'badge' in item ? counters?.[item.badge] : 0;
                return (
                    <NavLink
                        key={item.to}
                        to={item.to}
                        end={'end' in item}
                        onClick={onNavigate}
                        className={({ isActive }) =>
                            cn('flex items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors', isActive ? 'bg-ink text-white' : 'text-stone-600 hover:bg-stone-100 hover:text-ink')
                        }
                    >
                        <item.icon className="size-4" strokeWidth={1.75} />
                        <span className="flex-1">{t(`dashboard.nav.${item.key}`)}</span>
                        {!!count && <span className="rounded-full bg-brass px-1.5 text-[11px] font-semibold text-white tabular">{count}</span>}
                    </NavLink>
                );
            })}
            <hr className="my-3 border-line" />
            <Link to="/" className="flex items-center gap-3 rounded-md px-3 py-2 text-sm text-stone-600 hover:bg-stone-100 hover:text-ink">
                <ExternalLink className="size-4" strokeWidth={1.75} /> {t('dashboard.nav.viewSite')}
            </Link>
        </nav>
    );
}

export default function DashboardLayout() {
    const { t } = useTranslation();
    const { data: user } = useUser();
    const logout = useLogout();
    const navigate = useNavigate();
    const { pathname } = useLocation();
    const [open, setOpen] = useState(false);

    useEffect(() => { setOpen(false); }, [pathname]);

    const signOut = () => logout.mutate(undefined, { onSettled: () => navigate('/login') });

    return (
        <div className="min-h-screen bg-[#f7f4ef]">
            <aside className="fixed inset-y-0 left-0 z-30 hidden w-60 flex-col border-r border-line bg-white lg:flex">
                <div className="flex h-16 items-center border-b border-line px-5"><Logo to="/dashboard" /></div>
                <div className="flex-1 overflow-y-auto"><Sidebar /></div>
                <div className="border-t border-line p-4">
                    <p className="truncate text-sm font-medium text-ink">{user?.name}</p>
                    <p className="truncate text-xs text-stone-500">{user?.email}</p>
                </div>
            </aside>

            {open && (
                <div className="fixed inset-0 z-40 lg:hidden">
                    <div className="absolute inset-0 bg-ink/40" onClick={() => setOpen(false)} />
                    <aside className="absolute inset-y-0 left-0 w-64 bg-white shadow-xl">
                        <div className="flex h-16 items-center justify-between border-b border-line px-4">
                            <Logo to="/dashboard" />
                            <button onClick={() => setOpen(false)} aria-label={t('nav.close')}><X className="size-5" /></button>
                        </div>
                        <Sidebar onNavigate={() => setOpen(false)} />
                    </aside>
                </div>
            )}

            <div className="lg:pl-60">
                <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-4 border-b border-line bg-white/90 px-4 backdrop-blur sm:px-6">
                    <button className="rounded-md p-2 lg:hidden" onClick={() => setOpen(true)} aria-label={t('nav.menu')}><Menu className="size-5" /></button>
                    <p className="hidden text-sm text-stone-500 lg:block">L’Excellence · {user?.name}</p>
                    <div className="flex items-center gap-3">
                        <LanguageSwitch />
                        <button onClick={signOut} className="inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-sm text-stone-600 hover:bg-stone-100 hover:text-ink">
                            <LogOut className="size-4" /> <span className="hidden sm:inline">{t('auth.logout')}</span>
                        </button>
                    </div>
                </header>
                {user?.is_demo && (
                    <div className="border-b border-amber-200 bg-amber-50 px-4 py-2 text-center text-xs text-amber-900 sm:px-6">{t('dashboard.demoBanner')}</div>
                )}
                <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
                    <Outlet />
                </main>
            </div>
        </div>
    );
}

export function PageHeader({ title, subtitle, actions }: { title: string; subtitle?: string; actions?: React.ReactNode }) {
    return (
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
            <div>
                <h1 className="font-sans text-2xl font-semibold tracking-tight">{title}</h1>
                {subtitle && <p className="mt-1 text-sm text-stone-500">{subtitle}</p>}
            </div>
            {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
        </div>
    );
}
