import { useTranslation } from 'react-i18next';
import { Flame, Leaf, Plus, Sparkles, Star, WheatOff } from 'lucide-react';
import { cn, money } from '@/lib/format';
import type { Dish, DishTag } from '@/lib/types';
import { useCart } from '@/hooks/useCart';
import { QuantityStepper } from './CartDrawer';

const TAG_ICONS: Record<DishTag, typeof Leaf> = {
    signature: Star,
    vegetarian: Leaf,
    spicy: Flame,
    gluten_free: WheatOff,
    new: Sparkles,
};

export function DishTags({ tags, className }: { tags: DishTag[]; className?: string }) {
    const { t } = useTranslation();
    if (!tags.length) return null;
    return (
        <ul className={cn('flex flex-wrap gap-x-3 gap-y-1', className)}>
            {tags.map((tag) => {
                const Icon = TAG_ICONS[tag];
                return (
                    <li key={tag} className={cn('inline-flex items-center gap-1 text-xs', tag === 'signature' ? 'text-brass' : 'text-stone-500')}>
                        <Icon className="size-3.5" strokeWidth={1.75} aria-hidden /> {t(`tags.${tag}`)}
                    </li>
                );
            })}
        </ul>
    );
}

/** A menu line: photo, name, description, price and add-to-basket control. */
export default function DishCard({ dish }: { dish: Dish }) {
    const { t } = useTranslation();
    const { add, quantityOf } = useCart();
    const qty = quantityOf(dish.id);
    const orderable = dish.is_available && dish.is_orderable;

    return (
        <article className={cn('flex gap-4 rounded-2xl border border-line bg-white p-3 sm:p-4', !dish.is_available && 'opacity-60')}>
            {dish.image_small && (
                <img src={dish.image_small} alt="" loading="lazy" className="size-24 shrink-0 rounded-xl object-cover sm:size-28" />
            )}
            <div className="flex min-w-0 flex-1 flex-col">
                <div className="flex items-start justify-between gap-3">
                    <h3 className="font-sans text-[15px] font-semibold leading-snug text-ink">{dish.name}</h3>
                    <p className="shrink-0 text-[15px] font-medium text-ink tabular">{money(dish.price)}</p>
                </div>
                {dish.description && <p className="mt-1 line-clamp-2 text-sm leading-relaxed text-stone-500">{dish.description}</p>}
                <div className="mt-auto flex items-end justify-between gap-3 pt-3">
                    <DishTags tags={dish.tags} />
                    <div className="shrink-0">
                        {!dish.is_available ? (
                            <span className="text-xs font-medium text-stone-500">{t('menu.soldOut')}</span>
                        ) : !dish.is_orderable ? (
                            <span className="text-xs font-medium text-stone-500">{t('menu.dineInOnly')}</span>
                        ) : qty > 0 ? (
                            <QuantityStepper dishId={dish.id} quantity={qty} />
                        ) : (
                            <button
                                onClick={() => add(dish)}
                                disabled={!orderable}
                                className="inline-flex h-8 items-center gap-1 rounded-full bg-ink px-3 text-sm font-medium text-white transition-colors hover:bg-ink-soft"
                                aria-label={`${t('menu.add')} : ${dish.name}`}
                            >
                                <Plus className="size-3.5" /> {t('menu.add')}
                            </button>
                        )}
                    </div>
                </div>
            </div>
        </article>
    );
}
