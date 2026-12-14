import { useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Minus, Plus, ShoppingBag, X } from 'lucide-react';
import { useCart } from '@/hooks/useCart';
import { useMenu } from '@/hooks/useRestaurant';
import { money } from '@/lib/format';
import type { Dish } from '@/lib/types';
import { Button } from '@/components/ui/Button';

/** Basket lines resolved against the live menu (price, name, availability). */
export function useCartLines() {
    const { lines } = useCart();
    const { data: menu } = useMenu();

    return useMemo(() => {
        const dishes = new Map<number, Dish>();
        menu?.forEach((c) => c.dishes.forEach((d) => dishes.set(d.id, d)));
        const resolved = lines
            .map((l) => ({ ...l, dish: dishes.get(l.dish_id) }))
            .filter((l): l is typeof l & { dish: Dish } => !!l.dish);
        const valid = resolved.filter((l) => l.dish.is_available && l.dish.is_orderable);
        return {
            ready: !!menu,
            lines: resolved,
            valid,
            subtotal: valid.reduce((s, l) => s + l.dish.price * l.quantity, 0),
        };
    }, [lines, menu]);
}

export function QuantityStepper({ dishId, quantity }: { dishId: number; quantity: number }) {
    const { t } = useTranslation();
    const { setQuantity } = useCart();
    return (
        <div className="inline-flex items-center rounded-full border border-line bg-white">
            <button className="flex size-8 items-center justify-center rounded-full text-stone-600 hover:text-ink" onClick={() => setQuantity(dishId, quantity - 1)} aria-label={t('cart.decrease')}>
                <Minus className="size-3.5" />
            </button>
            <span className="w-6 text-center text-sm font-medium tabular" aria-live="polite">{quantity}</span>
            <button className="flex size-8 items-center justify-center rounded-full text-stone-600 hover:text-ink disabled:opacity-40" onClick={() => setQuantity(dishId, quantity + 1)} disabled={quantity >= 20} aria-label={t('cart.increase')}>
                <Plus className="size-3.5" />
            </button>
        </div>
    );
}

export default function CartDrawer() {
    const { t } = useTranslation();
    const navigate = useNavigate();
    const { open, setOpen, setQuantity } = useCart();
    const { lines, subtotal, valid } = useCartLines();

    useEffect(() => {
        if (!open) return;
        const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
        document.addEventListener('keydown', onKey);
        document.body.style.overflow = 'hidden';
        return () => {
            document.removeEventListener('keydown', onKey);
            document.body.style.overflow = '';
        };
    }, [open, setOpen]);

    if (!open) return null;

    return (
        <div className="fixed inset-0 z-50" role="dialog" aria-modal="true" aria-label={t('cart.title')}>
            <div className="absolute inset-0 bg-ink/40" onClick={() => setOpen(false)} />
            <aside className="absolute inset-y-0 right-0 flex w-full max-w-md flex-col bg-paper shadow-2xl">
                <div className="flex h-16 items-center justify-between border-b border-line px-5">
                    <h2 className="text-2xl">{t('cart.title')}</h2>
                    <button onClick={() => setOpen(false)} className="rounded-full p-2 hover:bg-sand" aria-label={t('nav.close')}><X className="size-5" /></button>
                </div>

                {lines.length === 0 ? (
                    <div className="flex flex-1 flex-col items-center justify-center px-8 text-center">
                        <ShoppingBag className="size-10 text-stone-300" strokeWidth={1.25} />
                        <p className="mt-4 font-display text-2xl text-ink">{t('cart.empty')}</p>
                        <p className="mt-1 text-sm text-stone-500">{t('cart.emptyText')}</p>
                        <Button variant="secondary" className="mt-6" onClick={() => { setOpen(false); navigate('/menu'); }}>{t('cart.browse')}</Button>
                    </div>
                ) : (
                    <>
                        <ul className="flex-1 divide-y divide-line overflow-y-auto px-5">
                            {lines.map(({ dish, quantity }) => {
                                const unavailable = !dish.is_available || !dish.is_orderable;
                                return (
                                    <li key={dish.id} className="flex gap-4 py-4">
                                        {dish.image_small && <img src={dish.image_small} alt="" className="size-16 shrink-0 rounded-lg object-cover" />}
                                        <div className="min-w-0 flex-1">
                                            <p className="text-sm font-medium leading-snug text-ink">{dish.name}</p>
                                            {unavailable ? (
                                                <p className="mt-1 text-xs font-medium text-danger">{t('cart.unavailable')}</p>
                                            ) : (
                                                <p className="mt-1 text-sm text-stone-500 tabular">{money(dish.price * quantity)}</p>
                                            )}
                                        </div>
                                        {unavailable ? (
                                            <button className="self-center text-xs text-stone-500 underline" onClick={() => setQuantity(dish.id, 0)}>{t('cart.remove')}</button>
                                        ) : (
                                            <div className="self-center"><QuantityStepper dishId={dish.id} quantity={quantity} /></div>
                                        )}
                                    </li>
                                );
                            })}
                        </ul>
                        <div className="border-t border-line bg-white p-5">
                            <Button
                                variant="brass"
                                size="lg"
                                className="w-full"
                                disabled={valid.length === 0}
                                onClick={() => { setOpen(false); navigate('/checkout'); }}
                            >
                                {t('cart.checkout', { amount: money(subtotal) })}
                            </Button>
                        </div>
                    </>
                )}
            </aside>
        </div>
    );
}
