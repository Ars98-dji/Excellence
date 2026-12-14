import { useParams, useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { CalendarPlus, CheckCircle2, Clock, MapPin, Users } from 'lucide-react';
import { api } from '@/lib/api';
import { cn, money, weekday } from '@/lib/format';
import type { Reservation } from '@/lib/types';
import { useRestaurant } from '@/hooks/useRestaurant';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import RetryPayment from '@/components/order/RetryPayment';
import { Button, ButtonLink } from '@/components/ui/Button';
import { EmptyState, Skeleton } from '@/components/ui/Feedback';

/** Builds an .ics file so the guest can add the booking to any calendar app. */
function downloadIcs(r: Reservation, address: string) {
    const start = new Date(`${r.date}T${r.time}:00`);
    const end = new Date(start.getTime() + 2 * 3600_000);
    const fmt = (d: Date) => d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
    const ics = [
        'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//L Excellence//Booking//FR', 'BEGIN:VEVENT',
        `UID:${r.code}@lexcellence`, `DTSTAMP:${fmt(new Date())}`, `DTSTART:${fmt(start)}`, `DTEND:${fmt(end)}`,
        `SUMMARY:L'Excellence · ${r.party_size} pers.`, `LOCATION:${address.replace(/,/g, '\\,')}`,
        `DESCRIPTION:Réservation ${r.code}`, 'END:VEVENT', 'END:VCALENDAR',
    ].join('\r\n');
    const url = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' }));
    const a = Object.assign(document.createElement('a'), { href: url, download: `lexcellence-${r.code}.ics` });
    a.click();
    URL.revokeObjectURL(url);
}

export default function ReservationTracking() {
    const { code = '' } = useParams();
    const [params] = useSearchParams();
    const { t } = useTranslation();
    useDocumentTitle(`${t('tracking.reservationTitle')} ${code}`);
    const { data: info } = useRestaurant();

    const { data: r, isLoading, isError } = useQuery({
        queryKey: ['reservation', code],
        queryFn: async () => (await api.get<{ data: Reservation }>(`/reservations/${code}`)).data.data,
        refetchInterval: (q) => (q.state.data?.status === 'pending_payment' ? 10_000 : false),
        retry: false,
    });

    if (isLoading) return <div className="container-page max-w-2xl py-14"><Skeleton className="h-80 rounded-2xl" /></div>;
    if (isError || !r) {
        return <div className="container-page py-20"><EmptyState title={t('tracking.notFound')} action={<ButtonLink to="/reserve">{t('nav.reserve')}</ButtonLink>} /></div>;
    }

    const confirmed = ['confirmed', 'seated', 'completed'].includes(r.status);
    const awaiting = r.status === 'pending_payment' || r.status === 'expired';
    const failed = awaiting && (r.payment?.status === 'declined' || r.payment?.status === 'cancelled' || params.get('payment') === 'declined');

    return (
        <div className="container-page max-w-2xl py-12 pb-24">
            <p className="eyebrow">{t('common.bookingCode')} {r.code}</p>
            <h1 className="mt-3 text-4xl sm:text-5xl">
                {confirmed ? t('tracking.reservationConfirmed', { name: r.name.split(' ')[0] }) : failed ? t('tracking.failedTitle') : t(`status.reservation.${r.status}`)}
            </h1>
            <p className="mt-3 text-stone-600">
                {confirmed ? t('tracking.reservationConfirmedText')
                    : failed ? t('tracking.failedText')
                    : r.status === 'expired' ? t('tracking.reservationExpiredText')
                    : r.status === 'pending_payment' ? t('tracking.reservationPendingText')
                    : t('tracking.reservationCancelledText')}
            </p>

            <section className={cn('mt-8 overflow-hidden rounded-2xl border bg-white', confirmed ? 'border-emerald-200' : 'border-line')}>
                <img src="/images/room.jpg" alt="" className="h-40 w-full object-cover" />
                <div className="p-5 sm:p-7">
                    <ul className="grid gap-4 text-sm sm:grid-cols-3">
                        <li className="flex gap-2.5"><Clock className="size-4 shrink-0 text-brass" /><span >{weekday(r.date)}<br /><strong className="text-ink">{r.time}</strong></span></li>
                        <li className="flex gap-2.5"><Users className="size-4 shrink-0 text-brass" /><span>{t('common.guests', { count: r.party_size })}</span></li>
                        <li className="flex gap-2.5"><MapPin className="size-4 shrink-0 text-brass" /><span>{info?.address}</span></li>
                    </ul>
                    <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-5 text-sm">
                        <span className="flex items-center gap-2 text-stone-600">
                            {r.payment?.status === 'approved' && <CheckCircle2 className="size-4 text-emerald-600" />}
                            {t('reserve.deposit')} {money(r.deposit)} · {r.payment ? t(`payment.status.${r.payment.status}`) : '—'}
                        </span>
                        {confirmed && info && (
                            <Button variant="secondary" size="sm" onClick={() => downloadIcs(r, info.address)}><CalendarPlus className="size-4" /> {t('tracking.addToCalendar')}</Button>
                        )}
                    </div>
                    {awaiting && <RetryPayment endpoint={`/reservations/${r.code}/pay`} amount={r.deposit} initial={r.payment?.channel} />}
                </div>
            </section>
            {info && <p className="mt-6 text-center text-sm text-stone-500">{t('tracking.questions', { phone: info.phone, code: r.code })}</p>}
        </div>
    );
}
