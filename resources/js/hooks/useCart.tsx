import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import type { Dish } from '@/lib/types';

export interface CartLine {
    dish_id: number;
    quantity: number;
}

interface CartContext {
    lines: CartLine[];
    count: number;
    open: boolean;
    setOpen: (open: boolean) => void;
    add: (dish: Pick<Dish, 'id'>) => void;
    setQuantity: (dishId: number, quantity: number) => void;
    clear: () => void;
    quantityOf: (dishId: number) => number;
}

const STORAGE_KEY = 'lx_cart';
const Ctx = createContext<CartContext | null>(null);

function load(): CartLine[] {
    try {
        const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]');
        return Array.isArray(parsed) ? parsed.filter((l) => Number.isInteger(l.dish_id) && l.quantity > 0) : [];
    } catch {
        return [];
    }
}

/**
 * The basket only stores dish ids and quantities. Names and prices always come
 * from the live menu, so a price change or a sold-out dish is never missed.
 */
export function CartProvider({ children }: { children: ReactNode }) {
    const [lines, setLines] = useState<CartLine[]>(load);
    const [open, setOpen] = useState(false);

    useEffect(() => { localStorage.setItem(STORAGE_KEY, JSON.stringify(lines)); }, [lines]);

    const setQuantity = useCallback((dishId: number, quantity: number) => {
        setLines((current) => {
            const q = Math.max(0, Math.min(20, quantity));
            if (q === 0) return current.filter((l) => l.dish_id !== dishId);
            return current.some((l) => l.dish_id === dishId)
                ? current.map((l) => (l.dish_id === dishId ? { ...l, quantity: q } : l))
                : [...current, { dish_id: dishId, quantity: q }];
        });
    }, []);

    const value = useMemo<CartContext>(() => ({
        lines,
        count: lines.reduce((n, l) => n + l.quantity, 0),
        open,
        setOpen,
        add: (dish) => setQuantity(dish.id, (lines.find((l) => l.dish_id === dish.id)?.quantity ?? 0) + 1),
        setQuantity,
        clear: () => setLines([]),
        quantityOf: (id) => lines.find((l) => l.dish_id === id)?.quantity ?? 0,
    }), [lines, open, setQuantity]);

    return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useCart(): CartContext {
    const ctx = useContext(Ctx);
    if (!ctx) throw new Error('useCart must be used inside CartProvider');
    return ctx;
}
