import { useTranslation } from 'react-i18next';
import { cn } from '@/lib/format';
import { useRestaurant } from '@/hooks/useRestaurant';

/** Weekly hours; today is highlighted. */
export default function OpeningHours({ className, inverted }: { className?: string; inverted?: boolean }) {
    const { t } = useTranslation();
    const { data: info } = useRestaurant();
    const days = t('days', { returnObjects: true }) as string[];
    const today = ((new Date().getDay() + 6) % 7) + 1;

    if (!info) return null;

    return (
        <dl className={cn('space-y-1.5 text-sm', className)}>
            {info.hours.map(({ day, services }) => (
                <div key={day} className={cn('flex justify-between gap-4', day === today && (inverted ? 'text-white' : 'font-medium text-ink'))}>
                    <dt>{days[day - 1]}</dt>
                    <dd className="text-right tabular">
                        {services.length ? services.map(([a, b]) => `${a}–${b}`).join(' · ') : t('hours.closed')}
                    </dd>
                </div>
            ))}
        </dl>
    );
}
