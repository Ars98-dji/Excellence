import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useMutation, useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { Bike, ShoppingBag } from 'lucide-react';
import { api, ensureCsrf, errorMessage, fieldErrors } from '@/lib/api';
import { cn, isoDate, money, time as fmtTime } from '@/lib/format';
import type { Order, OrderSlot, PaymentMethod, Zone } from '@/lib/types';
import { useCart } from '@/hooks/useCart';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { useCartLines, QuantityStepper } from '@/components/order/CartDrawer';
import PaymentOptions from '@/components/order/PaymentOptions';
import { Button, ButtonLink } from '@/components/ui/Button';
import { Input, Select, Textarea } from '@/components/ui/Field';
import { EmptyState, Skeleton } from '@/components/ui/Feedback';

const CONTACT_KEY = 'lx_contact';

interface Options {
    open_now: boolean;
    slots: OrderSlot[];
    zones: Zone[];
}

function savedContact() {
    try {
        return JSON.parse(localStorage.getItem(CONTACT_KEY) ?? '{}');
    } catch {
        return {};
    }
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
    return (
        <section className="rounded-2xl border border-line bg-white p-5 sm:p-6">
            <h2 className="font-sans text-base font-semibold text-ink">{title}</h2>
            <div className="mt-4">{children}</div>
        </section>
    );
}

export default function Checkout() {
    const { t } = useTranslation();
    useDocumentTitle(t('checkout.title'));
    const navigate = useNavigate();
    const { clear } = useCart();
    const { valid, subtotal, ready } = useCartLines();

    const { data: options } = useQuery({
        queryKey: ['order-options'],
        queryFn: async () => (await api.get<Options>('/order-options')).data,
        refetchInterval: 60_000,
    });

    const saved = useMemo(savedContact, []);
    const [form, setForm] = useState({
        type: 'delivery' as 'delivery' | 'pickup',
        delivery_zone_id: saved.delivery_zone_id ?? '',
        address: saved.address ?? '',
        address_notes: saved.address_notes ?? '',
        when: 'asap' as 'asap' | 'later',
        scheduled_for: '',
        customer_name: saved.customer_name ?? '',
        customer_phone: saved.customer_phone ?? '',
        customer_email: saved.customer_email ?? '',
        notes: '',
        payment_method: 'mobile_money' as PaymentMethod,
    });
    const set = <K extends keyof typeof form>(key: K, value: (typeof form)[K]) => setForm((f) => ({ ...f, [key]: value }));

    // Kitchen closed: only scheduled orders are possible.
    useEffect(() => {
        if (options && !options.open_now && form.when === 'asap') set('when', 'later');
    }, [options, form.when]);

    const zone = options?.zones.find((z) => String(z.id) === String(form.delivery_zone_id));
    const fee = form.type === 'delivery' ? zone?.fee ?? 0 : 0;
    const total = subtotal + fee;
    const missing = form.type === 'delivery' && zone ? Math.max(0, zone.min_order - subtotal) : 0;

    const submit = useMutation({
        mutationFn: async () => {
            await ensureCsrf();
            const payload = {
                type: form.type,
                items: valid.map((l) => ({ dish_id: l.dish_id, quantity: l.quantity })),
                customer_name: form.customer_name,
                customer_phone: form.customer_phone,
                customer_email: form.customer_email || null,
                delivery_zone_id: form.type === 'delivery' ? Number(form.delivery_zone_id) || null : null,
                address: form.type === 'delivery' ? form.address : null,
                address_notes: form.type === 'delivery' ? form.address_notes || null : null,
                scheduled_for: form.when === 'later' ? form.scheduled_for || 'invalid' : null,
                notes: form.notes || null,
                payment_method: form.payment_method,
            };
            const { data } = await api.post<{ data: Order; checkout_url: string | null }>('/orders', payload);
            return data;
        },
        onSuccess: (data) => {
            localStorage.setItem(CONTACT_KEY, JSON.stringify({
                customer_name: form.customer_name, customer_phone: form.customer_phone, customer_email: form.customer_email,
                delivery_zone_id: form.delivery_zone_id, address: form.address, address_notes: form.address_notes,
            }));
            clear();
            if (data.checkout_url) window.location.assign(data.checkout_url);
            else navigate(`/order/${data.data.code}`);
        },
    });
    const errors = fieldErrors(submit.error);
    const onSubmit = (e: FormEvent) => {
        e.preventDefault();
        submit.mutate();
    };

    const slotGroups = useMemo(() => {
        const today = isoDate(new Date());
        const groups = new Map<string, OrderSlot[]>();
        options?.slots.forEach((s) => groups.set(s.date, [...(groups.get(s.date) ?? []), s]));
        return [...groups.entries()].map(([date, slots]) => ({
            label: date === today ? t('common.today') : new Intl.DateTimeFormat(document.documentElement.lang, { weekday: 'long', day: 'numeric', month: 'long' }).format(new Date(`${date}T00:00:00`)),
            slots,
        }));
    }, [options, t]);

    if (ready && valid.length === 0 && !submit.isSuccess) {
        return (
            <div className="container-page py-20">
                <EmptyState icon={<ShoppingBag className="size-8" strokeWidth={1.5} />} title={t('checkout.emptyCart')} action={<ButtonLink to="/menu">{t('cart.browse')}</ButtonLink>} />
            </div>
        );
    }

    return (
        <div className="container-page py-12 pb-24">
            <h1 className="text-4xl sm:text-5xl">{t('checkout.title')}</h1>

            <form onSubmit={onSubmit} noValidate className="mt-8 grid items-start gap-6 lg:grid-cols-[1fr_380px]">
                <div className="min-w-0 space-y-5">
                    <Section title={t('checkout.how')}>
                        <div className="grid grid-cols-2 gap-2 rounded-full bg-sand p-1">
                            {(['delivery', 'pickup'] as const).map((type) => (
                                <button
                                    key={type}
                                    type="button"
                                    onClick={() => set('type', type)}
                                    aria-pressed={form.type === type}
                                    className={cn('inline-flex items-center justify-center gap-2 rounded-full py-2.5 text-sm font-medium transition-colors', form.type === type ? 'bg-white text-ink shadow-sm' : 'text-stone-600')}
                                >
                                    {type === 'delivery' ? <Bike className="size-4" /> : <ShoppingBag className="size-4" />} {t(`checkout.${type}`)}
                                </button>
                            ))}
                        </div>

                        {form.type === 'delivery' && (
                            <div className="mt-5 grid gap-4 sm:grid-cols-2">
                                <Select label={t('checkout.zone')} className="sm:col-span-2" value={form.delivery_zone_id} onChange={(e) => set('delivery_zone_id', e.target.value)} error={errors.delivery_zone_id}>
                                    <option value="">{t('checkout.chooseZone')}</option>
                                    {options?.zones.map((z) => (
                                        <option key={z.id} value={z.id}>{t('checkout.zoneOption', { name: z.name, fee: money(z.fee), eta: z.eta_minutes })}</option>
                                    ))}
                                </Select>
                                <Input label={t('checkout.address')} placeholder={t('checkout.addressPlaceholder')} className="sm:col-span-2" value={form.address} onChange={(e) => set('address', e.target.value)} error={errors.address} autoComplete="street-address" />
                                <Input label={t('checkout.addressNotes')} hint={t('common.optional')} placeholder={t('checkout.addressNotesPlaceholder')} className="sm:col-span-2" value={form.address_notes} onChange={(e) => set('address_notes', e.target.value)} />
                            </div>
                        )}
                    </Section>

                    <Section title={t('checkout.when')}>
                        {options && !options.open_now && <p className="mb-3 rounded-lg bg-sand px-3 py-2 text-sm text-stone-700">{t('checkout.closedNow')}</p>}
                        <div className="grid gap-2 sm:grid-cols-2">
                            {options?.open_now && (
                                <label className={cn('flex cursor-pointer items-center gap-3 rounded-xl border p-4', form.when === 'asap' ? 'border-ink ring-1 ring-ink' : 'border-line')}>
                                    <input type="radio" className="accent-ink" checked={form.when === 'asap'} onChange={() => set('when', 'asap')} />
                                    <span>
                                        <span className="block text-sm font-medium text-ink">{t('checkout.asap')}</span>
                                        <span className="block text-xs text-stone-500">{form.type === 'delivery' ? t('checkout.asapDelivery', { eta: zone?.eta_minutes ?? 45 }) : t('checkout.asapPickup')}</span>
                                    </span>
                                </label>
                            )}
                            <label className={cn('flex cursor-pointer items-center gap-3 rounded-xl border p-4', form.when === 'later' ? 'border-ink ring-1 ring-ink' : 'border-line', !options?.open_now && 'sm:col-span-2')}>
                                <input type="radio" className="accent-ink" checked={form.when === 'later'} onChange={() => set('when', 'later')} />
                                <span className="text-sm font-medium text-ink">{t('checkout.later')}</span>
                            </label>
                        </div>
                        {form.when === 'later' && (
                            <Select label={t('checkout.slot')} className="mt-4" value={form.scheduled_for} onChange={(e) => set('scheduled_for', e.target.value)} error={errors.scheduled_for}>
                                <option value="">—</option>
                                {slotGroups.map((g) => (
                                    <optgroup key={g.label} label={g.label}>
                                        {g.slots.map((s) => <option key={s.at} value={s.at}>{g.label} · {fmtTime(s.at)}</option>)}
                                    </optgroup>
                                ))}
                            </Select>
                        )}
                        {form.when === 'asap' && errors.scheduled_for && <p className="mt-2 text-sm text-danger">{errors.scheduled_for}</p>}
                    </Section>

                    <Section title={t('checkout.contact')}>
                        <div className="grid gap-4 sm:grid-cols-2">
                            <Input label={t('checkout.name')} className="sm:col-span-2" value={form.customer_name} onChange={(e) => set('customer_name', e.target.value)} error={errors.customer_name} autoComplete="name" />
                            <Input label={t('checkout.phone')} hint={t('checkout.phoneHint')} type="tel" inputMode="tel" placeholder="+229 01 …" value={form.customer_phone} onChange={(e) => set('customer_phone', e.target.value)} error={errors.customer_phone} autoComplete="tel" />
                            <Input label={t('checkout.email')} hint={t('checkout.emailHint')} type="email" value={form.customer_email} onChange={(e) => set('customer_email', e.target.value)} error={errors.customer_email} autoComplete="email" />
                            <Textarea label={t('checkout.notes')} hint={t('common.optional')} placeholder={t('checkout.notesPlaceholder')} rows={2} className="sm:col-span-2" value={form.notes} onChange={(e) => set('notes', e.target.value)} />
                        </div>
                    </Section>

                    <Section title={t('checkout.payment')}>
                        <PaymentOptions value={form.payment_method} onChange={(v) => set('payment_method', v)} amount={total} allowCash={form.type} error={errors.payment_method} />
                    </Section>
                </div>

                <aside className="space-y-4 lg:sticky lg:top-24">
                    <div className="rounded-2xl border border-line bg-white p-5 sm:p-6">
                        <h2 className="font-sans text-base font-semibold text-ink">{t('checkout.summary')}</h2>
                        {!ready ? <Skeleton className="mt-4 h-24" /> : (
                            <ul className="mt-4 divide-y divide-line">
                                {valid.map(({ dish, quantity }) => (
                                    <li key={dish.id} className="flex items-center gap-3 py-3">
                                        <div className="min-w-0 flex-1">
                                            <p className="text-sm leading-snug text-ink">{dish.name}</p>
                                            <p className="text-xs text-stone-500 tabular">{money(dish.price * quantity)}</p>
                                        </div>
                                        <QuantityStepper dishId={dish.id} quantity={quantity} />
                                    </li>
                                ))}
                            </ul>
                        )}
                        <dl className="mt-3 space-y-2 border-t border-line pt-4 text-sm">
                            <div className="flex justify-between"><dt className="text-stone-500">{t('common.subtotal')}</dt><dd className="tabular">{money(subtotal)}</dd></div>
                            {form.type === 'delivery' && (
                                <div className="flex justify-between"><dt className="text-stone-500">{t('common.deliveryFee')}</dt><dd className="tabular">{zone ? (zone.fee ? money(zone.fee) : t('common.free')) : '—'}</dd></div>
                            )}
                            <div className="flex justify-between border-t border-line pt-3 text-base font-semibold text-ink"><dt>{t('common.total')}</dt><dd className="tabular">{money(total)}</dd></div>
                        </dl>
                        {missing > 0 && zone && (
                            <p className="mt-4 rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-900">{t('checkout.minOrder', { amount: money(zone.min_order), missing: money(missing) })}</p>
                        )}
                        {errors.items && <p className="mt-3 text-sm text-danger">{errors.items}</p>}
                        {submit.isError && !Object.keys(errors).length && <p className="mt-3 text-sm text-danger">{errorMessage(submit.error, t('errors.generic'))}</p>}
                        <Button type="submit" variant="brass" size="lg" className="mt-5 w-full" loading={submit.isPending || submit.isSuccess} disabled={missing > 0 || valid.length === 0}>
                            {submit.isSuccess ? t('checkout.redirecting') : form.payment_method === 'cash' ? t('checkout.submitCash', { amount: money(total) }) : t('checkout.submitPay', { amount: money(total) })}
                        </Button>
                        <p className="mt-3 text-xs leading-relaxed text-stone-500">{t('checkout.terms')}</p>
                    </div>
                    <Link to="/menu" className="block text-center text-sm text-stone-600 hover:underline">← {t('nav.menu')}</Link>
                </aside>
            </form>
        </div>
    );
}
