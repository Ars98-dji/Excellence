import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { AlertCircle, Inbox } from 'lucide-react';
import { cn } from '@/lib/format';
import { Button } from './Button';

type Tone = 'neutral' | 'success' | 'warning' | 'danger' | 'info' | 'brass';

const tones: Record<Tone, string> = {
    neutral: 'bg-stone-100 text-stone-700',
    success: 'bg-emerald-50 text-success',
    warning: 'bg-amber-50 text-warning',
    danger: 'bg-red-50 text-danger',
    info: 'bg-sky-50 text-sky-800',
    brass: 'bg-sand text-[#7c6440]',
};

export function Badge({ tone = 'neutral', className, children }: { tone?: Tone; className?: string; children: ReactNode }) {
    return (
        <span className={cn('inline-flex items-center gap-1 rounded px-2 py-0.5 text-xs font-medium', tones[tone], className)}>
            {children}
        </span>
    );
}

export function Skeleton({ className }: { className?: string }) {
    return <div className={cn('animate-pulse rounded-md bg-stone-200/70', className)} />;
}

export function EmptyState({ title, text, action, icon }: { title: string; text?: string; action?: ReactNode; icon?: ReactNode }) {
    return (
        <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-line bg-white px-6 py-14 text-center">
            <div className="mb-3 text-stone-400">{icon ?? <Inbox className="size-8" strokeWidth={1.5} />}</div>
            <p className="font-medium text-ink">{title}</p>
            {text && <p className="mt-1 max-w-md text-sm text-stone-500">{text}</p>}
            {action && <div className="mt-5">{action}</div>}
        </div>
    );
}

export function ErrorState({ onRetry }: { onRetry?: () => void }) {
    const { t } = useTranslation();
    return (
        <div className="flex flex-col items-center justify-center rounded-lg border border-red-100 bg-red-50/40 px-6 py-12 text-center">
            <AlertCircle className="mb-3 size-7 text-danger" strokeWidth={1.5} />
            <p className="text-sm text-stone-700">{t('errors.load')}</p>
            {onRetry && (
                <Button variant="secondary" size="sm" className="mt-4" onClick={onRetry}>
                    {t('common.retry')}
                </Button>
            )}
        </div>
    );
}

export function Card({ className, children }: { className?: string; children: ReactNode }) {
    return <div className={cn('rounded-lg border border-line bg-white', className)}>{children}</div>;
}
