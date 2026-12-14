import { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Leaf, ShoppingBag } from 'lucide-react';
import { cn, money } from '@/lib/format';
import { useMenu } from '@/hooks/useRestaurant';
import { useCart } from '@/hooks/useCart';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import DishCard from '@/components/order/DishCard';
import { useCartLines } from '@/components/order/CartDrawer';
import { EmptyState, ErrorState, Skeleton } from '@/components/ui/Feedback';

export default function Menu() {
    const { t } = useTranslation();
    useDocumentTitle(t('menu.title'));
    const { data: menu, isLoading, isError, refetch } = useMenu();
    const { count, setOpen } = useCart();
    const { subtotal } = useCartLines();
    const [vegOnly, setVegOnly] = useState(false);
    const [active, setActive] = useState<string | null>(null);

    const categories = useMemo(
        () => (menu ?? [])
            .map((c) => ({ ...c, dishes: vegOnly ? c.dishes.filter((d) => d.tags.includes('vegetarian')) : c.dishes }))
            .filter((c) => c.dishes.length > 0),
        [menu, vegOnly],
    );

    // Highlight the category currently on screen.
    useEffect(() => {
        const observer = new IntersectionObserver(
            (entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.id)),
            { rootMargin: '-140px 0px -60% 0px' },
        );
        categories.forEach((c) => {
            const el = document.getElementById(`cat-${c.slug}`);
            if (el) observer.observe(el);
        });
        return () => observer.disconnect();
    }, [categories]);

    return (
        <div className="pb-28">
            <div className="container-page pt-14">
                <h1 className="text-5xl sm:text-6xl">{t('menu.title')}</h1>
                <p className="mt-4 max-w-2xl text-stone-600">{t('menu.text')}</p>
            </div>

            <div className="sticky top-16 z-30 mt-8 border-y border-line bg-paper/95 backdrop-blur">
                <div className="container-page flex items-center gap-2 overflow-x-auto py-3 [scrollbar-width:none]">
                    {categories.map((c) => (
                        <a
                            key={c.id}
                            href={`#cat-${c.slug}`}
                            className={cn('shrink-0 rounded-full px-4 py-1.5 text-sm transition-colors', active === `cat-${c.slug}` ? 'bg-ink text-white' : 'text-stone-600 hover:bg-sand')}
                        >
                            {c.name}
                        </a>
                    ))}
                    <span className="mx-1 h-5 w-px shrink-0 bg-line" />
                    <button
                        onClick={() => setVegOnly(!vegOnly)}
                        aria-pressed={vegOnly}
                        className={cn('inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-sm transition-colors', vegOnly ? 'border-emerald-700 bg-emerald-50 text-emerald-800' : 'border-line text-stone-600 hover:border-stone-300')}
                    >
                        <Leaf className="size-3.5" /> {t('tags.vegetarian')}
                    </button>
                </div>
            </div>

            <div className="container-page mt-10 space-y-14">
                {isLoading && Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-36 rounded-2xl" />)}
                {isError && <ErrorState onRetry={() => refetch()} />}
                {menu && categories.length === 0 && <EmptyState title={t('menu.empty')} />}
                {categories.map((c) => (
                    <section key={c.id} id={`cat-${c.slug}`} className="scroll-mt-36">
                        <h2 className="text-3xl sm:text-4xl">{c.name}</h2>
                        <div className="mt-6 grid gap-4 lg:grid-cols-2">
                            {c.dishes.map((dish) => <DishCard key={dish.id} dish={dish} />)}
                        </div>
                    </section>
                ))}
            </div>

            {count > 0 && (
                <div className="fixed inset-x-0 bottom-0 z-30 p-4 sm:bottom-6 sm:left-auto sm:right-6 sm:p-0">
                    <button
                        onClick={() => setOpen(true)}
                        className="flex w-full items-center justify-between gap-6 rounded-full bg-brass py-3 pl-5 pr-6 text-white shadow-xl shadow-brass/30 transition-colors hover:bg-[#8c4519] sm:w-auto"
                    >
                        <span className="inline-flex items-center gap-2 text-sm font-medium">
                            <ShoppingBag className="size-4" /> {t('common.items', { count })}
                        </span>
                        <span className="font-semibold tabular">{money(subtotal)}</span>
                    </button>
                </div>
            )}
        </div>
    );
}
