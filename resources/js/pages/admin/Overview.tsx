import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { ArrowRight } from 'lucide-react';
import { api } from '@/lib/api';
import { money, weekday } from '@/lib/format';
import type { Reservation } from '@/lib/types';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { PageHeader } from '@/components/layout/DashboardLayout';
import { Card, ErrorState, Skeleton } from '@/components/ui/Feedback';
import SalesChart from '@/components/ui/SalesChart';

interface OverviewData {
    kpis: {
        orders_today: number; revenue_today: number; average_ticket: number; deliveries_today: number;
        covers_today: number; bookings_today: number; active_orders: number; revenue_7d: number; revenue_prev_7d: number;
    };
    revenue: { date: string; total: number }[];
    top_dishes: { name: string; quantity: number; revenue: number }[];
    upcoming: Reservation[];
}

function Kpi({ label, value, hint, to }: { label: string; value: string; hint: string; to?: string }) {
    const body = (
        <>
            <p className="text-sm text-stone-500">{label}</p>
            <p className="mt-2 text-2xl font-semibold tracking-tight text-ink tabular">{value}</p>
            <p className="mt-1 text-xs text-stone-500">{hint}</p>
        </>
    );
    return to
        ? <Link to={to} className="rounded-xl border border-line bg-white p-5 transition-colors hover:border-stone-300">{body}</Link>
        : <div className="rounded-xl border border-line bg-white p-5">{body}</div>;
}

export default function Overview() {
    const { t } = useTranslation();
    useDocumentTitle(t('dashboard.overview.title'));
    const { data, isLoading, isError, refetch } = useQuery({
        queryKey: ['admin', 'overview'],
        queryFn: async () => (await api.get<OverviewData>('/admin/overview')).data,
        refetchInterval: 60_000,
    });

    if (isError) return <ErrorState onRetry={() => refetch()} />;

    const k = data?.kpis;
    const delta = k && k.revenue_prev_7d ? Math.round(((k.revenue_7d - k.revenue_prev_7d) / k.revenue_prev_7d) * 100) : null;
    const maxQty = Math.max(1, ...(data?.top_dishes.map((d) => d.quantity) ?? [1]));

    return (
        <>
            <PageHeader title={t('dashboard.overview.title')} subtitle={t('dashboard.overview.subtitle')} />
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {isLoading || !k ? Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-28 rounded-xl" />) : (
                    <>
                        <Kpi label={t('dashboard.overview.revenueToday')} value={money(k.revenue_today)} hint={t('dashboard.overview.ordersToday', { count: k.orders_today, avg: money(k.average_ticket) })} />
                        <Kpi label={t('dashboard.overview.activeOrders')} value={String(k.active_orders)} hint={t('dashboard.overview.activeHint', { count: k.deliveries_today })} to="/dashboard/orders" />
                        <Kpi label={t('dashboard.overview.covers')} value={String(k.covers_today)} hint={t('dashboard.overview.coversHint', { count: k.bookings_today })} to="/dashboard/reservations" />
                        <Kpi label={t('dashboard.overview.week')} value={money(k.revenue_7d)} hint={delta === null ? '—' : t('dashboard.overview.weekHint', { delta: `${delta > 0 ? '+' : ''}${delta} %` })} />
                    </>
                )}
            </div>

            <div className="mt-6 grid gap-6 xl:grid-cols-[1.6fr_1fr]">
                <Card className="p-5 sm:p-6">
                    <h2 className="font-sans text-base font-semibold text-ink">{t('dashboard.overview.chartTitle')}</h2>
                    <p className="mb-5 text-xs text-stone-500">{t('dashboard.overview.chartLegend')}</p>
                    {data ? <SalesChart data={data.revenue} label={t('dashboard.overview.chartTitle')} /> : <Skeleton className="h-52" />}
                </Card>
                <Card className="p-5 sm:p-6">
                    <h2 className="font-sans text-base font-semibold text-ink">{t('dashboard.overview.topDishes')}</h2>
                    <p className="mb-4 text-xs text-stone-500">{t('dashboard.overview.topDishesHint')}</p>
                    <ol className="space-y-3.5">
                        {data?.top_dishes.map((d) => (
                            <li key={d.name}>
                                <div className="flex justify-between gap-3 text-sm">
                                    <span className="truncate text-ink">{d.name}</span>
                                    <span className="shrink-0 text-stone-500 tabular">{t('dashboard.overview.sold', { count: d.quantity })}</span>
                                </div>
                                <div className="mt-1.5 h-1.5 rounded-full bg-stone-100">
                                    <div className="h-full rounded-full bg-brass" style={{ width: `${(d.quantity / maxQty) * 100}%` }} />
                                </div>
                            </li>
                        ))}
                    </ol>
                </Card>
            </div>

            <Card className="mt-6 p-5 sm:p-6">
                <div className="flex items-center justify-between gap-3">
                    <h2 className="font-sans text-base font-semibold text-ink">{t('dashboard.overview.upcoming')}</h2>
                    <Link to="/dashboard/reservations" className="inline-flex items-center gap-1 text-sm text-stone-600 hover:text-ink">{t('dashboard.nav.reservations')} <ArrowRight className="size-4" /></Link>
                </div>
                {data && data.upcoming.length === 0 && <p className="mt-4 text-sm text-stone-500">{t('dashboard.overview.noUpcoming')}</p>}
                <ul className="mt-3 divide-y divide-line">
                    {data?.upcoming.map((r) => (
                        <li key={r.code} className="flex items-center justify-between gap-4 py-3 text-sm">
                            <span className="w-28 shrink-0 font-medium text-ink tabular">{r.time} · <span className="font-normal text-stone-500">{weekday(r.date).split(' ')[0]}</span></span>
                            <span className="flex-1 truncate">{r.name}</span>
                            <span className="shrink-0 text-stone-500">{t('common.guests', { count: r.party_size })}</span>
                        </li>
                    ))}
                </ul>
            </Card>
        </>
    );
}
