import { useTranslation } from 'react-i18next';
import { Banknote, CreditCard, Smartphone } from 'lucide-react';
import { cn, eur } from '@/lib/format';
import type { PaymentMethod } from '@/lib/types';
import { useRestaurant } from '@/hooks/useRestaurant';

interface Props {
    value: PaymentMethod;
    onChange: (value: PaymentMethod) => void;
    amount: number;
    allowCash?: 'delivery' | 'pickup' | false;
    error?: string;
}

/** Mobile Money (FedaPay), PayPal (charged in EUR) and, for orders, cash. */
export default function PaymentOptions({ value, onChange, amount, allowCash = false, error }: Props) {
    const { t } = useTranslation();
    const { data: info } = useRestaurant();
    const rate = info?.xof_per_eur ?? 655.957;

    const options: { id: PaymentMethod; icon: typeof Smartphone; title: string; text: string }[] = [
        { id: 'mobile_money', icon: Smartphone, title: t('payment.mobile_money'), text: t('payment.mobile_moneyText') },
        { id: 'paypal', icon: CreditCard, title: t('payment.paypal'), text: t('payment.paypalText', { eur: eur(Math.max(0.01, amount / rate)) }) },
    ];
    if (allowCash) {
        options.push({ id: 'cash', icon: Banknote, title: t('payment.cash'), text: allowCash === 'delivery' ? t('payment.cashDelivery') : t('payment.cashPickup') });
    }
    const isDemo = value !== 'cash' && info?.demo_payments[value];

    return (
        <div>
            <div role="radiogroup" className="grid gap-2.5">
                {options.map((o) => (
                    <label
                        key={o.id}
                        className={cn(
                            'flex cursor-pointer items-start gap-3 rounded-xl border bg-white p-4 transition-colors',
                            value === o.id ? 'border-ink ring-1 ring-ink' : 'border-line hover:border-stone-300',
                        )}
                    >
                        <input type="radio" name="payment" className="mt-1 accent-ink" checked={value === o.id} onChange={() => onChange(o.id)} />
                        <o.icon className="mt-0.5 size-5 shrink-0 text-stone-500" strokeWidth={1.5} />
                        <span>
                            <span className="block text-sm font-medium text-ink">{o.title}</span>
                            <span className="block text-sm text-stone-500">{o.text}</span>
                        </span>
                    </label>
                ))}
            </div>
            {isDemo && <p className="mt-3 rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-900">{t('payment.demo')}</p>}
            {error && <p className="mt-2 text-sm text-danger">{error}</p>}
        </div>
    );
}
