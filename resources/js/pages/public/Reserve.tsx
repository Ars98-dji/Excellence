import { useMemo, useState, type FormEvent } from 'react';
import { useMutation, useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { CalendarDays, Minus, Plus, Users } from 'lucide-react';
import { api, ensureCsrf, errorMessage, fieldErrors } from '@/lib/api';
import { cn, isoDate, money, weekday } from '@/lib/format';
import type { PaymentChannel, Reservation, Slot } from '@/lib/types';
import { useRestaurant } from '@/hooks/useRestaurant';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import PaymentOptions from '@/components/order/PaymentOptions';
import { Button } from '@/components/ui/Button';
import { Input, Select, Textarea } from '@/components/ui/Field';
import { Skeleton } from '@/components/ui/Feedback';

const CONTACT_KEY = 'lx_contact';

function nextDays(count: number): Date[] {
    const start = new Date();
    start.setHours(0, 0, 0, 0);
    return Array.from({ length: count }, (_, i) => new Date(start.getFullYear(), start.getMonth(), start.getDate() + i));
}

export default function Reserve() {
    const { t, i18n } = useTranslation();
    useDocumentTitle(t('reserve.title'));
    const { data: info } = useRestaurant();
    const maxParty = info?.max_party_online ?? 10;
    const deposit = info?.deposit_per_guest ?? 5000;

    const days = useMemo(() => nextDays(14), []);
    const [party, setParty] = useState(2);
    const [date, setDate] = useState(isoDate(days[0]));
    const [time, setTime] = useState<string | null>(null);

    const saved = useMemo(() => {
        try { return JSON.parse(localStorage.getItem(CONTACT_KEY) ?? '{}'); } catch { return {}; }
    }, []);
    const [form, setForm] = useState({
        name: saved.customer_name ?? '',
        email: saved.customer_email ?? '',
        phone: saved.customer_phone ?? '',
        occasion: '',
        notes: '',
        payment_method: 'mobile_money' as PaymentChannel,
    });

    const availability = useQuery({
        queryKey: ['availability', date, party],
        queryFn: async () => (await api.get<{ open: boolean; slots: Slot[] }>('/availability', { params: { date, party_size: party } })).data,
        refetchInterval: 60_000,
    });

    const slots = availability.data?.slots ?? [];
    const lunch = slots.filter((s) => s.time < '16:00');
    const dinner = slots.filter((s) => s.time >= '16:00');
    const anyAvailable = slots.some((s) => s.available);

    const submit = useMutation({
        mutationFn: async () => {
            await ensureCsrf();
            const { data } = await api.post<{ data: Reservation; checkout_url: string }>('/reservations', {
                date, time, party_size: party, ...form, occasion: form.occasion || null, notes: form.notes || null,
            });
            return data;
        },
        onSuccess: (data) => {
            localStorage.setItem(CONTACT_KEY, JSON.stringify({ ...saved, customer_name: form.name, customer_email: form.email, customer_phone: form.phone }));
            window.location.assign(data.checkout_url);
        },
        onError: () => availability.refetch(),
    });
    const errors = fieldErrors(submit.error);

    const onSubmit = (e: FormEvent) => {
        e.preventDefault();
        submit.mutate();
    };

    const changeParty = (n: number) => {
        setParty(Math.min(maxParty, Math.max(1, n)));
        setTime(null);
    };

    const SlotGroup = ({ label, items }: { label: string; items: Slot[] }) => items.length ? (
        <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-stone-500">{label}</p>
            <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
                {items.map((s) => (
                    <button
                        key={s.time}
                        type="button"
                        disabled={!s.available}
                        onClick={() => setTime(s.time)}
                        aria-pressed={time === s.time}
                        className={cn(
                            'relative rounded-xl border py-2.5 text-sm font-medium tabular transition-colors',
                            time === s.time ? 'border-ink bg-ink text-white' : 'border-line bg-white text-ink hover:border-stone-400',
                            !s.available && 'cursor-not-allowed border-dashed bg-transparent text-stone-400 line-through hover:border-line',
                        )}
                        title={s.available && s.seats_left <= 8 ? t('reserve.seatsLeft', { count: s.seats_left }) : undefined}
                    >
                        {s.time}
                        {s.available && s.seats_left <= 8 && <span className="absolute -right-1 -top-1 size-2 rounded-full bg-brass" aria-hidden />}
                    </button>
                ))}
            </div>
        </div>
    ) : null;

    return (
        <div className="container-page py-12 pb-24">
            <div className="max-w-2xl">
                <h1 className="text-4xl sm:text-5xl">{t('reserve.title')}</h1>
                <p className="mt-3 text-stone-600">{t('reserve.text', { amount: money(deposit) })}</p>
            </div>

            <form onSubmit={onSubmit} noValidate className="mt-10 grid items-start gap-6 lg:grid-cols-[1fr_380px]">
                <div className="min-w-0 space-y-5">
                    <section className="rounded-2xl border border-line bg-white p-5 sm:p-6">
                        <div className="flex flex-wrap items-center justify-between gap-4">
                            <p className="flex items-center gap-2 text-sm font-semibold text-ink"><Users className="size-4 text-brass" /> {t('reserve.party')}</p>
                            <div className="inline-flex items-center gap-1 rounded-full border border-line">
                                <button type="button" className="flex size-10 items-center justify-center rounded-full disabled:opacity-30" onClick={() => changeParty(party - 1)} disabled={party <= 1} aria-label="−"><Minus className="size-4" /></button>
                                <span className="w-24 text-center text-sm font-medium tabular" aria-live="polite">{t('common.guests', { count: party })}</span>
                                <button type="button" className="flex size-10 items-center justify-center rounded-full disabled:opacity-30" onClick={() => changeParty(party + 1)} disabled={party >= maxParty} aria-label="+"><Plus className="size-4" /></button>
                            </div>
                        </div>
                        {party >= maxParty && info && <p className="mt-3 text-xs text-stone-500">{t('reserve.largeGroup', { count: maxParty, phone: info.phone })}</p>}

                        <p className="mt-7 flex items-center gap-2 text-sm font-semibold text-ink"><CalendarDays className="size-4 text-brass" /> {t('reserve.date')}</p>
                        <div className="-mx-1 mt-3 flex gap-2 overflow-x-auto px-1 pb-1 [scrollbar-width:thin]">
                            {days.map((d, i) => {
                                const value = isoDate(d);
                                return (
                                    <button
                                        key={value}
                                        type="button"
                                        onClick={() => { setDate(value); setTime(null); }}
                                        aria-pressed={date === value}
                                        className={cn('flex w-16 shrink-0 flex-col items-center rounded-xl border py-2.5 transition-colors', date === value ? 'border-ink bg-ink text-white' : 'border-line bg-white hover:border-stone-400')}
                                    >
                                        <span className="text-[11px] uppercase tracking-wide opacity-70">{i === 0 ? t('common.today').slice(0, 5) : new Intl.DateTimeFormat(i18n.language, { weekday: 'short' }).format(d)}</span>
                                        <span className="font-display text-2xl leading-tight">{d.getDate()}</span>
                                        <span className="text-[11px] opacity-70">{new Intl.DateTimeFormat(i18n.language, { month: 'short' }).format(d)}</span>
                                    </button>
                                );
                            })}
                        </div>

                        <p className="mt-7 text-sm font-semibold text-ink">{t('reserve.time')} <span className="font-normal text-stone-500">· {weekday(date)}</span></p>
                        <div className="mt-3 space-y-4">
                            {availability.isLoading && <Skeleton className="h-24" />}
                            {availability.data && !availability.data.open && <p className="rounded-lg bg-sand px-3 py-2.5 text-sm text-stone-700">{t('reserve.closedDay')}</p>}
                            {availability.data?.open && !anyAvailable && <p className="rounded-lg bg-sand px-3 py-2.5 text-sm text-stone-700">{t('reserve.noSlots', { count: party })}</p>}
                            <SlotGroup label={t('reserve.lunch')} items={lunch} />
                            <SlotGroup label={t('reserve.dinner')} items={dinner} />
                            {errors.time && <p className="text-sm text-danger">{errors.time}</p>}
                        </div>
                    </section>

                    <section className={cn('rounded-2xl border border-line bg-white p-5 transition-opacity sm:p-6', !time && 'pointer-events-none opacity-50')} aria-disabled={!time}>
                        <h2 className="font-sans text-base font-semibold text-ink">{t('reserve.details')}</h2>
                        <div className="mt-4 grid gap-4 sm:grid-cols-2">
                            <Input label={t('reserve.name')} className="sm:col-span-2" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} error={errors.name} autoComplete="name" />
                            <Input label={t('reserve.email')} type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} error={errors.email} autoComplete="email" />
                            <Input label={t('reserve.phone')} type="tel" placeholder="+229 01 …" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} error={errors.phone} autoComplete="tel" />
                            <Select label={t('reserve.occasion')} value={form.occasion} onChange={(e) => setForm({ ...form, occasion: e.target.value })}>
                                <option value="">{t('reserve.occasions.none')}</option>
                                {(['birthday', 'anniversary', 'business', 'other'] as const).map((o) => <option key={o} value={o}>{t(`reserve.occasions.${o}`)}</option>)}
                            </Select>
                            <Textarea label={t('reserve.notes')} hint={t('common.optional')} placeholder={t('reserve.notesPlaceholder')} rows={1} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
                        </div>
                        <p className="mt-6 text-sm font-semibold text-ink">{t('reserve.payWith')}</p>
                        <div className="mt-3">
                            <PaymentOptions value={form.payment_method} onChange={(v) => setForm({ ...form, payment_method: v as PaymentChannel })} amount={party * deposit} error={errors.payment_method} />
                        </div>
                    </section>
                </div>

                <aside className="rounded-2xl border border-line bg-white p-5 sm:p-6 lg:sticky lg:top-24">
                    <img src="/images/room.jpg" alt="" className="aspect-[16/9] w-full rounded-xl object-cover" />
                    <p className="mt-5 font-display text-2xl text-ink">
                        {time ? t('reserve.summary', { guests: t('common.guests', { count: party }), date: weekday(date), time }) : t('common.guests', { count: party })}
                    </p>
                    <dl className="mt-4 border-t border-line pt-4 text-sm">
                        <div className="flex justify-between font-semibold text-ink"><dt>{t('reserve.deposit')}</dt><dd className="tabular">{money(party * deposit)}</dd></div>
                        <dd className="mt-1 text-xs leading-relaxed text-stone-500">{t('reserve.depositText', { count: party, each: money(deposit) })}</dd>
                    </dl>
                    {submit.isError && !Object.keys(errors).length && <p className="mt-4 text-sm text-danger">{errorMessage(submit.error, t('errors.generic'))}</p>}
                    <Button type="submit" variant="brass" size="lg" className="mt-5 w-full" disabled={!time} loading={submit.isPending || submit.isSuccess}>
                        {t('reserve.submit', { amount: money(party * deposit) })}
                    </Button>
                    {!time && <p className="mt-2 text-center text-xs text-stone-500">{t('reserve.pickTime')}</p>}
                </aside>
            </form>
        </div>
    );
}
