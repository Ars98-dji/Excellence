import { useTranslation } from 'react-i18next';
import { useQueryClient } from '@tanstack/react-query';
import { cn } from '@/lib/format';
import { LOCALES } from '@/i18n';

export default function LanguageSwitch({ className, inverted }: { className?: string; inverted?: boolean }) {
    const { i18n } = useTranslation();
    const client = useQueryClient();
    const current = i18n.language?.slice(0, 2);

    return (
        <div className={cn('inline-flex rounded-md border p-0.5 text-xs font-semibold', inverted ? 'border-white/20' : 'border-line', className)} role="group" aria-label="Language">
            {LOCALES.map((lng) => (
                <button
                    key={lng}
                    type="button"
                    onClick={() => {
                        i18n.changeLanguage(lng);
                        client.invalidateQueries();
                    }}
                    aria-pressed={current === lng}
                    className={cn(
                        'rounded px-2 py-1 uppercase transition-colors',
                        current === lng
                            ? inverted ? 'bg-white text-ink' : 'bg-ink text-white'
                            : inverted ? 'text-white/70 hover:text-white' : 'text-stone-500 hover:text-ink',
                    )}
                >
                    {lng}
                </button>
            ))}
        </div>
    );
}
