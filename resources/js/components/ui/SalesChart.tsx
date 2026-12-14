import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { cn, date as fmtDate, money } from '@/lib/format';

interface Point { date: string; total: number }

const BAR = '#a5541f';

/**
 * Daily sales as thin bars anchored to the baseline. One series, so no legend:
 * the card title names it. Hover shows the exact value; a table is kept for screen readers.
 */
export default function SalesChart({ data, label }: { data: Point[]; label: string }) {
    const { t } = useTranslation();
    const [hover, setHover] = useState<number | null>(null);
    const peak = Math.max(1, ...data.map((d) => d.total));
    const max = peak * 1.15;
    const H = 180;
    const ticks = [0, 0.5, 1].map((f) => Math.round(peak * f));
    const today = data.length - 1;

    return (
        <div>
            <div className="relative flex" style={{ height: H + 24 }}>
                <div className="flex w-12 shrink-0 flex-col-reverse justify-between pb-6 text-[11px] text-stone-400 tabular" style={{ height: H + 24 }}>
                    {ticks.map((v) => <span key={v} className="leading-none" style={{ transform: 'translateY(50%)' }}>{money(v, { compact: true }).replace(' FCFA', '')}</span>)}
                </div>
                <div className="relative flex-1" aria-hidden>
                    {ticks.map((v) => (
                        <div key={v} className="absolute inset-x-0 border-t border-stone-100" style={{ bottom: 24 + (v / max) * H }} />
                    ))}
                    <div className="absolute inset-x-0 bottom-6 top-0 flex items-end gap-[2px]">
                        {data.map((d, i) => (
                            <div
                                key={d.date}
                                className="relative flex h-full flex-1 items-end justify-center"
                                onMouseEnter={() => setHover(i)}
                                onMouseLeave={() => setHover(null)}
                            >
                                <div
                                    className={cn('w-full max-w-[22px] rounded-t-[4px] transition-opacity', hover !== null && hover !== i && 'opacity-50')}
                                    style={{ height: Math.max(d.total ? 2 : 0, (d.total / max) * H), background: BAR }}
                                />
                                {hover === i && (
                                    <div className="pointer-events-none absolute bottom-full z-10 mb-1 whitespace-nowrap rounded-md bg-ink px-2.5 py-1.5 text-xs text-white shadow-lg" style={{ bottom: (d.total / max) * H + 8 }}>
                                        <p className="text-stone-300">{fmtDate(d.date, 'short')}{i === today ? ` · ${t('common.today')}` : ''}</p>
                                        <p className="font-semibold tabular">{money(d.total)}</p>
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                    <div className="absolute inset-x-0 bottom-0 flex h-6 items-end gap-[2px] text-[11px] text-stone-400">
                        {data.map((d, i) => (
                            <span key={d.date} className="flex-1 text-center tabular">{i % 2 === today % 2 ? new Date(`${d.date}T00:00:00`).getDate() : ''}</span>
                        ))}
                    </div>
                </div>
            </div>
            <table className="sr-only">
                <caption>{label}</caption>
                <tbody>
                    {data.map((d) => <tr key={d.date}><th scope="row">{d.date}</th><td>{money(d.total)}</td></tr>)}
                </tbody>
            </table>
        </div>
    );
}
