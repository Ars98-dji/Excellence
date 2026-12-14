import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { useMutation, useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { CreditCard, FlaskConical, Smartphone } from 'lucide-react';
import { api, ensureCsrf, errorMessage } from '@/lib/api';
import { eur, money } from '@/lib/format';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { Button } from '@/components/ui/Button';
import { EmptyState, Skeleton } from '@/components/ui/Feedback';

interface DemoPayment {
    channel: 'mobile_money' | 'paypal';
    status: string;
    amount: number;
    charged_amount: number;
    charged_currency: string;
    description: string;
    cancel_url: string;
}

/** Stand-in for the FedaPay / PayPal page when the demo runs without provider keys. */
export default function DemoCheckout() {
    const { id } = useParams();
    const [params] = useSearchParams();
    const token = params.get('token') ?? '';
    const { t } = useTranslation();
    useDocumentTitle(t('demoCheckout.title'));
    const navigate = useNavigate();

    const { data, isLoading, isError } = useQuery({
        queryKey: ['demo-payment', id],
        queryFn: async () => (await api.get<{ data: DemoPayment }>(`/payments/${id}/demo`, { params: { token } })).data.data,
        retry: false,
    });

    const complete = useMutation({
        mutationFn: async (outcome: 'approve' | 'decline') => {
            await ensureCsrf();
            return (await api.post<{ redirect: string }>(`/payments/${id}/demo`, { token, outcome })).data;
        },
        onSuccess: (res) => navigate(res.redirect, { replace: true }),
    });

    if (isLoading) return <div className="mx-auto max-w-md px-5 py-16"><Skeleton className="h-96 rounded-2xl" /></div>;
    if (isError || !data) return <div className="container-page py-20"><EmptyState title={t('tracking.notFound')} /></div>;

    const paypal = data.channel === 'paypal';

    return (
        <div className="min-h-screen bg-stone-100 px-5 py-12">
            <div className="mx-auto max-w-md">
                <p className="mx-auto flex w-fit items-center gap-2 rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-900"><FlaskConical className="size-3.5" /> {t('demoCheckout.badge')}</p>
                <div className="mt-5 overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-stone-200">
                    <div className={paypal ? 'bg-[#003087] p-6 text-white' : 'bg-[#ffcc00] p-6 text-stone-900'}>
                        <p className="flex items-center gap-2 text-sm font-semibold">
                            {paypal ? <CreditCard className="size-4" /> : <Smartphone className="size-4" />}
                            {paypal ? t('demoCheckout.paypalTitle') : t('demoCheckout.momoTitle')}
                        </p>
                        <p className="mt-4 text-xs uppercase tracking-wide opacity-70">{t('demoCheckout.amount')}</p>
                        <p className="text-3xl font-semibold tabular">{paypal ? eur(data.charged_amount) : money(data.amount)}</p>
                        {paypal && <p className="text-sm opacity-80 tabular">= {money(data.amount)}</p>}
                        <p className="mt-3 text-sm opacity-80">{data.description}</p>
                    </div>
                    <div className="p-6">
                        <h1 className="font-sans text-lg font-semibold text-ink">{t('demoCheckout.title')}</h1>
                        <p className="mt-2 text-sm leading-relaxed text-stone-600">{t('demoCheckout.text')}</p>
                        <p className="mt-3 text-sm text-stone-500">{paypal ? t('demoCheckout.paypalText') : t('demoCheckout.momoText')}</p>
                        {data.status !== 'pending' ? (
                            <p className="mt-6 rounded-lg bg-stone-100 px-3 py-2 text-sm">{t('demoCheckout.done')}</p>
                        ) : (
                            <div className="mt-6 space-y-2">
                                <Button className="w-full" size="lg" loading={complete.isPending && complete.variables === 'approve'} onClick={() => complete.mutate('approve')}>{t('demoCheckout.approve')}</Button>
                                <Button variant="secondary" className="w-full" loading={complete.isPending && complete.variables === 'decline'} onClick={() => complete.mutate('decline')}>{t('demoCheckout.decline')}</Button>
                                <a href={data.cancel_url} className="block pt-2 text-center text-sm text-stone-500 hover:underline">{t('demoCheckout.back')}</a>
                            </div>
                        )}
                        {complete.isError && <p className="mt-3 text-sm text-danger">{errorMessage(complete.error, t('errors.generic'))}</p>}
                    </div>
                </div>
            </div>
        </div>
    );
}
