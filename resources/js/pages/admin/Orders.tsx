import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { Bike, Clock, MessageSquare, Phone, ShoppingBag } from 'lucide-react';
import { api } from '@/lib/api';
import { cn, isoDate, money, relative, time } from '@/lib/format';
import type { Order, OrderStatus } from '@/lib/types';
import { useAdminMutation } from '@/hooks/useAdminMutation';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { PageHeader } from '@/components/layout/DashboardLayout';
import { Button } from '@/components/ui/Button';
import { Badge, EmptyState, ErrorState, Skeleton } from '@/components/ui/Feedback';
import { Input } from '@/components/ui/Field';

const COLUMNS: OrderStatus[] = ['received', 'preparing', 'ready', 'out_for_delivery'];

function OrderCard({ order }: { order: Order }) {
    const { t } = useTranslation();
    const advance = useAdminMutation(
        () => api.post<{ data: Order }>(`/admin/orders/${order.id}/advance`).then((r) => r.data.data),
        (o) => t('dashboard.orders.moved', { code: o.code, status: t(`status.order.${o.status}`) }),
    );
    const cancel = useAdminMutation(() => api.post(`/admin/orders/${order.id}/cancel`));
    const paidOnline = order.payment?.status === 'approved';

    return (
        <article className={cn('rounded-xl border bg-white p-4 shadow-sm', order.status === 'received' ? 'border-brass/50' : 'border-line')}>
            <header className="flex items-start justify-between gap-2">
                <div>
                    <p className="flex items-center gap-1.5 text-sm font-semibold text-ink">
                        {order.type === 'delivery' ? <Bike className="size-4 text-brass" /> : <ShoppingBag className="size-4 text-brass" />}
                        {order.code}
                    </p>
                    <p className="mt-0.5 text-xs text-stone-500">{order.placed_at && t('dashboard.orders.placed', { time: relative(order.placed_at) })}</p>
                </div>
                <Badge tone={order.scheduled_for ? 'info' : 'neutral'}>
                    <Clock className="size-3" /> {order.scheduled_for ? t('dashboard.orders.for', { time: time(order.scheduled_for) }) : t('dashboard.orders.asap')}
                </Badge>
            </header>

            <ul className="mt-3 space-y-1 border-y border-line py-3 text-sm">
                {order.items.map((item, i) => (
                    <li key={i} className="flex gap-2"><span className="w-5 shrink-0 font-semibold tabular">{item.quantity}×</span><span className="text-stone-700">{item.name}</span></li>
                ))}
            </ul>
            {order.notes && <p className="mt-2 flex gap-1.5 rounded-md bg-amber-50 px-2 py-1.5 text-xs text-amber-900"><MessageSquare className="mt-0.5 size-3 shrink-0" /> {order.notes}</p>}

            <div className="mt-3 space-y-1 text-xs text-stone-600">
                <p className="font-medium text-ink">{order.customer_name}</p>
                {order.customer_phone && <a href={`tel:${order.customer_phone.replace(/\s/g, '')}`} className="inline-flex items-center gap-1 hover:underline"><Phone className="size-3" /> {order.customer_phone}</a>}
                {order.type === 'delivery' && <p>{order.address} · {order.zone?.name}</p>}
                {order.address_notes && <p className="italic">{order.address_notes}</p>}
            </div>

            <div className="mt-3 flex items-center justify-between gap-2">
                <span className="text-sm font-semibold tabular">{money(order.total)}</span>
                <Badge tone={paidOnline ? 'success' : 'warning'}>{paidOnline ? t('dashboard.orders.paidOnline') : t('dashboard.orders.cash')}</Badge>
            </div>

            <div className="mt-4 flex gap-2">
                {order.next_status && (
                    <Button size="sm" className="flex-1" loading={advance.isPending} onClick={() => advance.mutate(undefined)}>
                        {t(`dashboard.orders.next.${order.next_status}` as 'dashboard.orders.next.ready')}
                    </Button>
                )}
                {order.can_cancel && (
                    <Button size="sm" variant="ghost" loading={cancel.isPending} onClick={() => window.confirm(t('dashboard.orders.cancelConfirm', { code: order.code })) && cancel.mutate(undefined)}>
                        {t('dashboard.orders.cancel')}
                    </Button>
                )}
            </div>
        </article>
    );
}

function Board() {
    const { t } = useTranslation();
    const { data, isLoading, isError, refetch } = useQuery({
        queryKey: ['admin', 'orders', 'active'],
        queryFn: async () => (await api.get<{ data: Order[] }>('/admin/orders', { params: { scope: 'active' } })).data.data,
        refetchInterval: 15_000,
    });

    if (isError) return <ErrorState onRetry={() => refetch()} />;

    return (
        <div className="-mx-4 flex snap-x gap-4 overflow-x-auto px-4 pb-4 sm:mx-0 sm:px-0 xl:grid xl:grid-cols-4 xl:overflow-visible">
            {COLUMNS.map((status) => {
                const orders = data?.filter((o) => o.status === status) ?? [];
                return (
                    <section key={status} className="w-[290px] shrink-0 snap-start xl:w-auto">
                        <h2 className="mb-3 flex items-center justify-between font-sans text-sm font-semibold text-ink">
                            {t(`status.order.${status}`)}
                            <span className="rounded-full bg-stone-200 px-2 text-xs tabular">{orders.length}</span>
                        </h2>
                        <div className="space-y-3">
                            {isLoading && <Skeleton className="h-56 rounded-xl" />}
                            {!isLoading && orders.length === 0 && <p className="rounded-xl border border-dashed border-stone-300 p-6 text-center text-xs text-stone-500">{t('dashboard.orders.empty')}</p>}
                            {orders.map((o) => <OrderCard key={o.code} order={o} />)}
                        </div>
                    </section>
                );
            })}
        </div>
    );
}

function History() {
    const { t } = useTranslation();
    const [date, setDate] = useState(isoDate(new Date()));
    const { data, isLoading } = useQuery({
        queryKey: ['admin', 'orders', 'history', date],
        queryFn: async () => (await api.get<{ data: Order[] }>('/admin/orders', { params: { scope: 'history', date } })).data.data,
    });
    const total = data?.filter((o) => o.status === 'completed').reduce((s, o) => s + o.total, 0) ?? 0;

    return (
        <div>
            <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
                <Input type="date" label={t('reserve.date')} value={date} max={isoDate(new Date())} onChange={(e) => e.target.value && setDate(e.target.value)} className="w-48" />
                <p className="text-sm text-stone-600">{t('common.total')} : <strong className="tabular text-ink">{money(total)}</strong></p>
            </div>
            {isLoading ? <Skeleton className="h-60 rounded-xl" /> : !data?.length ? <EmptyState title={t('dashboard.orders.emptyHistory')} /> : (
                <div className="overflow-x-auto rounded-xl border border-line bg-white">
                    <table className="w-full text-sm">
                        <tbody className="divide-y divide-line">
                            {data.map((o) => (
                                <tr key={o.code}>
                                    <td className="px-4 py-3 font-medium tabular">{o.placed_at && time(o.placed_at)}</td>
                                    <td className="px-4 py-3">{o.code}</td>
                                    <td className="px-4 py-3">{o.customer_name}</td>
                                    <td className="px-4 py-3 text-stone-500">{t(`checkout.${o.type}`)}</td>
                                    <td className="px-4 py-3 text-stone-500">{t(`payment.${o.payment_method}`)}</td>
                                    <td className="px-4 py-3"><Badge tone={o.status === 'completed' ? 'success' : 'danger'}>{t(`status.order.${o.status}`)}</Badge></td>
                                    <td className="px-4 py-3 text-right font-medium tabular">{money(o.total)}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
}

export default function Orders() {
    const { t } = useTranslation();
    useDocumentTitle(t('dashboard.orders.title'));
    const [tab, setTab] = useState<'board' | 'history'>('board');

    return (
        <>
            <PageHeader
                title={t('dashboard.orders.title')}
                subtitle={tab === 'board' ? t('dashboard.orders.subtitle') : undefined}
                actions={
                    <div className="inline-flex rounded-full bg-stone-200/70 p-1 text-sm">
                        {(['board', 'history'] as const).map((k) => (
                            <button key={k} onClick={() => setTab(k)} aria-pressed={tab === k} className={cn('rounded-full px-4 py-1.5', tab === k ? 'bg-white font-medium text-ink shadow-sm' : 'text-stone-600')}>
                                {t(`dashboard.orders.${k}`)}
                            </button>
                        ))}
                    </div>
                }
            />
            {tab === 'board' ? <Board /> : <History />}
        </>
    );
}
