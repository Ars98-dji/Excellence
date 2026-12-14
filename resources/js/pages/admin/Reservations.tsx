import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { ChevronLeft, ChevronRight, MessageSquare, Phone } from 'lucide-react';
import { api } from '@/lib/api';
import { isoDate, weekday } from '@/lib/format';
import type { Reservation, ReservationStatus } from '@/lib/types';
import { useAdminMutation } from '@/hooks/useAdminMutation';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { PageHeader } from '@/components/layout/DashboardLayout';
import { Button } from '@/components/ui/Button';
import { Badge, EmptyState, ErrorState, Skeleton } from '@/components/ui/Feedback';

interface DayData {
    date: string;
    summary: { bookings: number; covers: number; lunch_covers: number; dinner_covers: number; capacity: number };
    data: Reservation[];
}

const TONES: Record<ReservationStatus, 'neutral' | 'success' | 'warning' | 'danger' | 'info' | 'brass'> = {
    pending_payment: 'warning', confirmed: 'info', seated: 'brass', completed: 'success', no_show: 'danger', cancelled: 'neutral', expired: 'neutral',
};

function Row({ r }: { r: Reservation }) {
    const { t } = useTranslation();
    const [table, setTable] = useState(r.table_label ?? '');
    const update = useAdminMutation((data: Partial<Pick<Reservation, 'status' | 'table_label'>>) => api.patch(`/admin/reservations/${r.id}`, data), t('dashboard.reservations.updated'));

    return (
        <li className="grid gap-3 p-4 sm:grid-cols-[70px_1fr_auto] sm:items-center">
            <p className="font-display text-2xl leading-none text-ink tabular">{r.time}</p>
            <div className="min-w-0">
                <p className="flex flex-wrap items-center gap-2 text-sm">
                    <span className="font-medium text-ink">{r.name}</span>
                    <span className="text-stone-500">{t('common.guests', { count: r.party_size })}</span>
                    <Badge tone={TONES[r.status]}>{t(`status.reservation.${r.status}`)}</Badge>
                    {r.occasion && <Badge tone="brass">{t(`reserve.occasions.${r.occasion}`)}</Badge>}
                </p>
                <p className="mt-1 flex flex-wrap gap-x-4 text-xs text-stone-500">
                    {r.phone && <a href={`tel:${r.phone.replace(/\s/g, '')}`} className="inline-flex items-center gap-1 hover:underline"><Phone className="size-3" /> {r.phone}</a>}
                    <span>{r.code}</span>
                </p>
                {r.notes && <p className="mt-1.5 inline-flex gap-1.5 text-xs text-amber-900"><MessageSquare className="mt-0.5 size-3 shrink-0" /> {r.notes}</p>}
            </div>
            <div className="flex flex-wrap items-center gap-2">
                {['confirmed', 'seated'].includes(r.status) && (
                    <input
                        aria-label={t('dashboard.reservations.table')}
                        placeholder={t('dashboard.reservations.tablePlaceholder')}
                        value={table}
                        onChange={(e) => setTable(e.target.value)}
                        onBlur={() => table !== (r.table_label ?? '') && update.mutate({ table_label: table || null })}
                        className="h-8 w-16 rounded-md border border-line px-2 text-center text-sm"
                    />
                )}
                {r.transitions?.map((s) => (
                    <Button
                        key={s}
                        size="sm"
                        variant={s === 'seated' || s === 'completed' || s === 'confirmed' ? 'primary' : 'ghost'}
                        loading={update.isPending && update.variables?.status === s}
                        onClick={() => update.mutate({ status: s })}
                    >
                        {t(`dashboard.reservations.actions.${s}` as 'dashboard.reservations.actions.seated')}
                    </Button>
                ))}
            </div>
        </li>
    );
}

export default function Reservations() {
    const { t } = useTranslation();
    useDocumentTitle(t('dashboard.reservations.title'));
    const [date, setDate] = useState(isoDate(new Date()));
    const { data, isLoading, isError, refetch } = useQuery({
        queryKey: ['admin', 'reservations', date],
        queryFn: async () => (await api.get<DayData>('/admin/reservations', { params: { date } })).data,
        refetchInterval: 30_000,
    });

    const shift = (days: number) => {
        const d = new Date(`${date}T00:00:00`);
        d.setDate(d.getDate() + days);
        setDate(isoDate(d));
    };
    const s = data?.summary;

    return (
        <>
            <PageHeader title={t('dashboard.reservations.title')} subtitle={s ? t('dashboard.reservations.subtitle', { capacity: s.capacity }) : undefined} />
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-1">
                    <Button variant="secondary" size="sm" onClick={() => shift(-1)} aria-label={t('dashboard.reservations.prev')}><ChevronLeft className="size-4" /></Button>
                    <input type="date" value={date} onChange={(e) => e.target.value && setDate(e.target.value)} className="h-8 rounded-full border border-line bg-white px-3 text-sm" />
                    <Button variant="secondary" size="sm" onClick={() => shift(1)} aria-label={t('dashboard.reservations.next')}><ChevronRight className="size-4" /></Button>
                    {date !== isoDate(new Date()) && <Button variant="ghost" size="sm" onClick={() => setDate(isoDate(new Date()))}>{t('common.today')}</Button>}
                </div>
                <p className="font-display text-xl text-ink">{weekday(date)}</p>
            </div>

            {s && (
                <div className="mb-4 flex flex-wrap gap-x-6 gap-y-1 rounded-xl border border-line bg-white px-5 py-3 text-sm text-stone-600">
                    <span className="font-medium text-ink">{t('dashboard.reservations.bookings', { count: s.bookings })}</span>
                    <span>{t('dashboard.reservations.covers', { count: s.covers })}</span>
                    <span>{t('dashboard.reservations.lunch', { count: s.lunch_covers })}</span>
                    <span>{t('dashboard.reservations.dinner', { count: s.dinner_covers })}</span>
                </div>
            )}

            {isError && <ErrorState onRetry={() => refetch()} />}
            {isLoading && <Skeleton className="h-72 rounded-xl" />}
            {data && data.data.length === 0 && <EmptyState title={t('dashboard.reservations.empty')} />}
            {data && data.data.length > 0 && (
                <ul className="divide-y divide-line overflow-hidden rounded-xl border border-line bg-white">
                    {data.data.map((r) => <Row key={`${r.code}-${r.status}-${r.table_label}`} r={r} />)}
                </ul>
            )}
        </>
    );
}
