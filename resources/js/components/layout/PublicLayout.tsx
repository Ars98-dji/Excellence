import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Menu, ShoppingBag, X } from 'lucide-react';
import { cn } from '@/lib/format';
import { useUser } from '@/hooks/useAuth';
import { useCart } from '@/hooks/useCart';
import { useRestaurant } from '@/hooks/useRestaurant';
import Logo from './Logo';
import LanguageSwitch from './LanguageSwitch';
import { ButtonLink } from '@/components/ui/Button';
import CartDrawer from '@/components/order/CartDrawer';
import ChatAssistant from '@/components/ChatAssistant';
import OpeningHours from '@/components/order/OpeningHours';

const PORTFOLIO = 'https://arsene-djivoedo.vercel.app';

const links = [
    { to: '/menu', key: 'nav.menu' },
    { to: '/reserve', key: 'nav.reserve' },
    { to: '/#story', key: 'nav.story' },
];

function CartButton({ className }: { className?: string }) {
    const { t } = useTranslation();
    const { count, setOpen } = useCart();
    return (
        <button
            onClick={() => setOpen(true)}
            className={cn('relative inline-flex size-10 items-center justify-center rounded-full border border-line bg-white text-ink transition-colors hover:border-ink/30', className)}
            aria-label={`${t('nav.cart')} (${count})`}
        >
            <ShoppingBag className="size-[18px]" strokeWidth={1.75} />
            {count > 0 && (
                <span className="absolute -right-1 -top-1 flex min-w-5 items-center justify-center rounded-full bg-brass px-1 text-[11px] font-semibold leading-5 text-white tabular">{count}</span>
            )}
        </button>
    );
}

function Header() {
    const { t } = useTranslation();
    const [open, setOpen] = useState(false);
    const { pathname } = useLocation();

    useEffect(() => { setOpen(false); }, [pathname]);
    useEffect(() => {
        document.body.style.overflow = open ? 'hidden' : '';
    }, [open]);

    return (
        <header className="sticky top-0 z-40 border-b border-line/70 bg-paper/90 backdrop-blur">
            <div className="container-page flex h-16 items-center justify-between gap-6">
                <Logo />
                <nav className="hidden items-center gap-1 md:flex" aria-label="Main">
                    {links.map((link) => (
                        <NavLink
                            key={link.to}
                            to={link.to}
                            className={({ isActive }) => cn('px-3 py-2 text-sm transition-colors', isActive && !link.to.includes('#') ? 'font-medium text-ink' : 'text-stone-600 hover:text-ink')}
                        >
                            {t(link.key)}
                        </NavLink>
                    ))}
                </nav>
                <div className="flex items-center gap-2.5">
                    <div className="hidden items-center gap-2.5 sm:flex">
                        <LanguageSwitch />
                        <ButtonLink to="/menu" variant="brass" size="sm">{t('nav.order')}</ButtonLink>
                    </div>
                    <CartButton />
                    <button className="rounded-full p-2 text-ink md:hidden" onClick={() => setOpen(!open)} aria-expanded={open} aria-label={open ? t('nav.close') : t('nav.openMenu')}>
                        {open ? <X className="size-6" /> : <Menu className="size-6" />}
                    </button>
                </div>
            </div>
            {open && (
                <div className="fixed inset-x-0 bottom-0 top-16 z-40 overflow-y-auto bg-paper md:hidden">
                    <nav className="container-page flex flex-col py-4" aria-label="Mobile">
                        {[{ to: '/menu', key: 'nav.order' }, ...links].map((link) => (
                            <Link key={link.key} to={link.to} className="border-b border-line py-4 font-display text-2xl text-ink">
                                {t(link.key)}
                            </Link>
                        ))}
                        <div className="mt-6"><LanguageSwitch /></div>
                    </nav>
                </div>
            )}
        </header>
    );
}

function Footer() {
    const { t } = useTranslation();
    const { data: user } = useUser();
    const { data: info } = useRestaurant();

    return (
        <footer className="bg-ink text-stone-300">
            <div className="container-page grid gap-10 py-14 md:grid-cols-[1.3fr_1fr_1fr_1.2fr]">
                <div>
                    <Logo inverted />
                    <p className="mt-4 max-w-xs text-sm leading-relaxed text-stone-400">{t('footer.tagline')}</p>
                </div>
                <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.16em] text-brass-light">{t('footer.explore')}</p>
                    <ul className="mt-4 space-y-2.5 text-sm">
                        <li><Link className="hover:text-white" to="/menu">{t('nav.menu')}</Link></li>
                        <li><Link className="hover:text-white" to="/reserve">{t('nav.reserve')}</Link></li>
                        <li><Link className="hover:text-white" to={user ? '/dashboard' : '/login'}>{user ? t('nav.dashboard') : t('nav.login')}</Link></li>
                    </ul>
                </div>
                <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.16em] text-brass-light">{t('footer.contact')}</p>
                    {info && (
                        <ul className="mt-4 space-y-2.5 text-sm">
                            <li>{info.address}</li>
                            <li><a className="hover:text-white" href={`tel:${info.phone.replace(/\s/g, '')}`}>{info.phone}</a></li>
                        </ul>
                    )}
                </div>
                <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.16em] text-brass-light">{t('hours.title')}</p>
                    <OpeningHours className="mt-4" inverted />
                </div>
            </div>
            <div className="border-t border-white/10">
                <div className="container-page flex flex-col gap-2 py-5 text-xs text-stone-500 sm:flex-row sm:items-center sm:justify-between">
                    <p>{t('footer.demo')}</p>
                    <p className="shrink-0">
                        {t('footer.credit')}{' '}
                        <a href={PORTFOLIO} target="_blank" rel="noreferrer" className="text-stone-300 underline-offset-2 hover:underline">Arsène Djivoedo</a>
                    </p>
                </div>
            </div>
        </footer>
    );
}

export default function PublicLayout() {
    const { t } = useTranslation();
    return (
        <div className="flex min-h-screen flex-col">
            <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded focus:bg-white focus:px-3 focus:py-2">{t('nav.skip')}</a>
            <Header />
            <main id="main" className="flex-1"><Outlet /></main>
            <Footer />
            <CartDrawer />
            <ChatAssistant />
        </div>
    );
}
