import { useParams, useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { AlertCircle, Check, Clock, MapPin, Radio, Store } from 'lucide-react';
import { api } from '@/lib/api';
import { cn, money, time, weekday } from '@/lib/format';
import type { Order } from '@/lib/types';
import { useRestaurant } from '@/hooks/useRestaurant';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import RetryPayment from '@/components/order/RetryPayment';
import { ButtonLink } from '@/components/ui/Button';
import { EmptyState, Skeleton } from '@/components/ui/Feedback';

const FINAL = ['completed', 'cancelled'];

function Notice({ tone, title, text, children }: { tone: 'warning' | 'danger' | 'neutral'; title: string; text: string; children?: React.ReactNode }) {
    return (
        <div className={cn('rounded-2xl border p-5 sm:p-6', tone === 'danger' ? 'border-red-200 bg-red-50' : tone === 'warning' ? 'border-amber-200 bg-amber-50' : 'border-line bg-white')}>
            <p className="flex items-center gap-2 font-semibold text-ink"><AlertCircle className="size-4" /> {title}</p>
            <p className="mt-1 text-sm text-stone-700">{text}</p>
            {children}
        </div>
    );
}

export default function OrderTracking() {
    const { code = '' } = useParams();
    const [params] = useSearchParams();
    const { t } = useTranslation();
    useDocumentTitle(`${t('tracking.orderTitle')} ${code}`);
    const { data: info } = useRestaurant();

    const { data: order, isLoading, isError } = useQuery({
        queryKey: ['order', code],
        queryFn: async () => (await api.get<{ data: Order }>(`/orders/${code}`)).data.data,
        refetchInterval: (q) => (q.state.data && FINAL.includes(q.state.data.status) ? false : 15_000),
        retry: false,
    });

    if (isLoading) return <div className="container-page max-w-3xl py-14"><Skeleton className="h-80 rounded-2xl" /></div>;
    if (isError || !order) {
        return <div className="container-page py-20"><EmptyState title={t('tracking.notFound')} action={<ButtonLink to="/menu">{t('cart.browse')}</ButtonLink>} /></div>;
    }

    const awaitingPayment = order.status === 'pending_payment' || order.status === 'expired';
    const failed = awaitingPayment && (order.payment?.status === 'declined' || order.payment?.status === 'cancelled' || params.get('payment') === 'declined');
    const currentIndex = order.timeline.indexOf(order.status);
    const reference = order.scheduled_for ?? order.placed_at;
    const etaMinutes = order.type === 'delivery' ? order.zone?.eta_minutes ?? 45 : 25;
    const eta = reference ? new Date(new Date(reference).getTime() + (order.scheduled_for ? 0 : etaMinutes * 60_000)) : null;

    return (
        <div className="container-page max-w-3xl py-12 pb-24">
            <p className="eyebrow">{t('common.orderCode')} {order.code}</p>
            <h1 className="mt-3 text-4xl sm:text-5xl">
                {awaitingPayment ? t('tracking.orderTitle') : order.status === 'cancelled' ? t('tracking.cancelledTitle') : t('tracking.thanks', { name: order.customer_name.split(' ')[0] })}
            </h1>

            <div className="mt-8 space-y-5">
                {awaitingPayment && (
                    failed ? (
                        <Notice tone="danger" title={t('tracking.failedTitle')} text={t('tracking.failedText')}>
                            <RetryPayment endpoint={`/orders/${order.code}/pay`} amount={order.total} initial={order.payment?.channel} />
                        </Notice>
                    ) : order.status === 'expired' ? (
                        <Notice tone="warning" title={t('tracking.expiredTitle')} text={t('tracking.expiredText')}>
                            <RetryPayment endpoint={`/orders/${order.code}/pay`} amount={order.total} initial={order.payment?.channel} />
                        </Notice>
                    ) : (
                        <Notice tone="warning" title={t('tracking.pendingTitle')} text={t('tracking.pendingText')}>
                            <RetryPayment endpoint={`/orders/${order.code}/pay`} amount={order.total} initial={order.payment?.channel} />
                        </Notice>
                    )
                )}
                {order.status === 'cancelled' && <Notice tone="neutral" title={t('tracking.cancelledTitle')} text={t('tracking.cancelledText')} />}

                {!awaitingPayment && order.status !== 'cancelled' && (
                    <section className="rounded-2xl border border-line bg-white p-5 sm:p-7">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                            <p className="flex items-center gap-2 text-sm text-stone-600">
                                <Clock className="size-4 text-brass" />
                                {order.scheduled_for
                                    ? t('tracking.scheduledFor', { date: weekday(order.scheduled_for), time: time(order.scheduled_for) })
                                    : eta && (order.type === 'delivery' ? t('tracking.eta', { time: time(eta) }) : t('tracking.readyBy', { time: time(eta) }))}
                            </p>
                            {order.status !== 'completed' && (
                                <p className="inline-flex items-center gap-1.5 text-xs text-emerald-700"><Radio className="size-3.5 animate-pulse" /> {t('tracking.live')}</p>
                            )}
                        </div>
                        <ol className="mt-7 grid gap-5 sm:grid-cols-4 sm:gap-2">
                            {order.timeline.map((step, i) => {
                                const done = i <= currentIndex;
                                const label = step === 'completed' ? t(`status.orderStep.completed_${order.type}`) : t(`status.orderStep.${step}`);
                                return (
                                    <li key={step} className="flex items-center gap-3 sm:flex-col sm:items-start sm:gap-3">
                                        <div className="flex w-full items-center gap-2">
                                            <span className={cn('flex size-8 shrink-0 items-center justify-center rounded-full border-2 text-sm font-semibold', done ? 'border-brass bg-brass text-white' : 'border-line text-stone-400', i === currentIndex && order.status !== 'completed' && 'ring-4 ring-brass/20')}>
                                                {done ? <Check className="size-4" strokeWidth={2.5} /> : i + 1}
                                            </span>
                                            {i < order.timeline.length - 1 && <span className={cn('hidden h-0.5 flex-1 rounded sm:block', i < currentIndex ? 'bg-brass' : 'bg-line')} />}
                                        </div>
                                        <span className={cn('text-sm', done ? 'font-medium text-ink' : 'text-stone-500')}>{label}</span>
                                    </li>
                                );
                            })}
                        </ol>
                    </section>
                )}

                <section className="grid gap-5 sm:grid-cols-2">
                    <div className="rounded-2xl border border-line bg-white p-5 sm:p-6">
                        <p className="flex items-center gap-2 text-sm font-semibold text-ink">
                            {order.type === 'delivery' ? <MapPin className="size-4 text-brass" /> : <Store className="size-4 text-brass" />}
                            {order.type === 'delivery' ? t('tracking.deliverTo') : t('tracking.pickupAt')}
                        </p>
                        <p className="mt-2 text-sm text-stone-600">{order.type === 'delivery' ? `${order.address} · ${order.zone?.name}` : info?.address}</p>
                        {order.payment && (
                            <p className="mt-4 text-sm text-stone-600">
                                {t(`payment.${order.payment_method}`)} · <span className={order.payment.status === 'approved' ? 'text-emerald-700' : ''}>{t(`payment.status.${order.payment.status}`)}</span>
                                {order.payment.charged_currency === 'EUR' && <span className="text-stone-400"> ({order.payment.charged_amount.toFixed(2)} €)</span>}
                            </p>
                        )}
                        {order.payment_method === 'cash' && <p className="mt-4 text-sm text-stone-600">{order.type === 'delivery' ? t('payment.cashDelivery') : t('payment.cashPickup')}</p>}
                    </div>
                    <div className="rounded-2xl border border-line bg-white p-5 sm:p-6">
                        <p className="text-sm font-semibold text-ink">{t('tracking.details')}</p>
                        <ul className="mt-2 space-y-1.5 text-sm">
                            {order.items.map((item, i) => (
                                <li key={i} className="flex justify-between gap-3"><span className="text-stone-600">{item.quantity} × {item.name}</span><span className="tabular">{money(item.quantity * item.unit_price)}</span></li>
                            ))}
                            {order.delivery_fee > 0 && <li className="flex justify-between gap-3"><span className="text-stone-600">{t('common.deliveryFee')}</span><span className="tabular">{money(order.delivery_fee)}</span></li>}
                        </ul>
                        <p className="mt-3 flex justify-between border-t border-line pt-3 font-semibold text-ink"><span>{t('common.total')}</span><span className="tabular">{money(order.total)}</span></p>
                    </div>
                </section>

                {info && <p className="text-center text-sm text-stone-500">{t('tracking.questions', { phone: info.phone, code: order.code })}</p>}
                {order.status === 'completed' && <div className="text-center"><ButtonLink to="/menu" variant="secondary">{t('tracking.orderAgain')}</ButtonLink></div>}
            </div>
        </div>
    );
}
