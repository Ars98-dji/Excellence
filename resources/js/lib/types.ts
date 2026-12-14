export type Locale = 'fr' | 'en';

export interface User {
    id: number;
    name: string;
    email: string;
    role: 'admin' | 'staff';
    is_demo: boolean;
}

export type DishTag = 'signature' | 'vegetarian' | 'spicy' | 'gluten_free' | 'new';

export interface Dish {
    id: number;
    category_id: number;
    name: string;
    description: string | null;
    price: number;
    image: string | null;
    image_small: string | null;
    tags: DishTag[];
    is_available: boolean;
    is_orderable: boolean;
}

/** Back-office shape: translatable fields come as {fr, en}. */
export interface AdminDish extends Omit<Dish, 'name' | 'description'> {
    name: { fr: string; en?: string };
    description: { fr?: string; en?: string };
}

export interface Category<D = Dish> {
    id: number;
    slug?: string;
    name: string;
    dishes: D[];
}

export interface RestaurantInfo {
    name: string;
    phone: string;
    address: string;
    hours: { day: number; services: [string, string][] }[];
    open_now: boolean;
    deposit_per_guest: number;
    max_party_online: number;
    booking_days_ahead: number;
    xof_per_eur: number;
    demo_payments: { mobile_money: boolean; paypal: boolean };
}

export interface Zone {
    id: number;
    name: string;
    fee: number;
    min_order: number;
    eta_minutes: number;
    is_active?: boolean;
}

export interface OrderSlot {
    date: string;
    time: string;
    at: string;
}

export type PaymentChannel = 'mobile_money' | 'paypal';
export type PaymentMethod = PaymentChannel | 'cash';
export type PaymentStatus = 'pending' | 'approved' | 'declined' | 'cancelled';

export interface Payment {
    id: number;
    provider: 'fedapay' | 'paypal' | 'demo';
    channel: PaymentChannel | null;
    status: PaymentStatus;
    amount: number;
    charged_amount: number;
    charged_currency: string;
    paid_at: string | null;
}

export type OrderStatus = 'pending_payment' | 'received' | 'preparing' | 'ready' | 'out_for_delivery' | 'completed' | 'cancelled' | 'expired';

export interface Order {
    id: number | null;
    code: string;
    type: 'delivery' | 'pickup';
    status: OrderStatus;
    next_status: OrderStatus | null;
    timeline: OrderStatus[];
    payment_method: PaymentMethod;
    customer_name: string;
    customer_phone: string | null;
    zone: { name: string; eta_minutes: number } | null;
    address: string | null;
    address_notes: string | null;
    notes: string | null;
    scheduled_for: string | null;
    items: { name: string; quantity: number; unit_price: number; notes: string | null }[];
    subtotal: number;
    delivery_fee: number;
    total: number;
    can_cancel: boolean;
    payment: Payment | null;
    created_at: string;
    placed_at: string | null;
    completed_at: string | null;
}

export type ReservationStatus = 'pending_payment' | 'confirmed' | 'seated' | 'completed' | 'no_show' | 'cancelled' | 'expired';

export interface Reservation {
    id: number | null;
    code: string;
    name: string;
    email: string | null;
    phone: string | null;
    party_size: number;
    date: string;
    time: string;
    occasion: 'birthday' | 'anniversary' | 'business' | 'other' | null;
    notes: string | null;
    status: ReservationStatus;
    transitions: ReservationStatus[] | null;
    deposit: number;
    table_label: string | null;
    payment: Payment | null;
    created_at: string;
}

export interface Slot {
    time: string;
    available: boolean;
    seats_left: number;
}
