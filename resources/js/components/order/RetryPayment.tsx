import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { api, ensureCsrf, errorMessage, fieldErrors } from '@/lib/api';
import type { PaymentChannel } from '@/lib/types';
import PaymentOptions from './PaymentOptions';
import { Button } from '@/components/ui/Button';

/** Lets the customer pay again after a declined, cancelled or abandoned payment. */
export default function RetryPayment({ endpoint, amount, initial }: { endpoint: string; amount: number; initial?: PaymentChannel | null }) {
    const { t } = useTranslation();
    const [method, setMethod] = useState<PaymentChannel>(initial ?? 'mobile_money');
    const pay = useMutation({
        mutationFn: async () => {
            await ensureCsrf();
            return (await api.post<{ checkout_url: string }>(endpoint, { payment_method: method })).data;
        },
        onSuccess: (data) => window.location.assign(data.checkout_url),
    });
    const errors = fieldErrors(pay.error);

    return (
        <div className="mt-5">
            <PaymentOptions value={method} onChange={(v) => setMethod(v as PaymentChannel)} amount={amount} error={errors.payment_method} />
            {pay.isError && !errors.payment_method && <p className="mt-2 text-sm text-danger">{errorMessage(pay.error, t('errors.generic'))}</p>}
            <Button variant="brass" className="mt-4" loading={pay.isPending || pay.isSuccess} onClick={() => pay.mutate()}>{t('tracking.retry')}</Button>
        </div>
    );
}
