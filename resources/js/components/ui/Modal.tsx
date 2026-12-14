import { useEffect, useRef, type ReactNode } from 'react';
import { X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { cn } from '@/lib/format';

interface ModalProps {
    open: boolean;
    onClose: () => void;
    title: string;
    description?: string;
    children: ReactNode;
    footer?: ReactNode;
    size?: 'md' | 'lg';
}

/** Native <dialog>: focus trapping, Escape and backdrop come from the browser. */
export function Modal({ open, onClose, title, description, children, footer, size = 'md' }: ModalProps) {
    const ref = useRef<HTMLDialogElement>(null);
    const { t } = useTranslation();

    useEffect(() => {
        const dialog = ref.current;
        if (!dialog) return;
        if (open && !dialog.open) dialog.showModal();
        if (!open && dialog.open) dialog.close();
    }, [open]);

    return (
        <dialog
            ref={ref}
            onClose={onClose}
            onClick={(e) => e.target === ref.current && onClose()}
            className={cn(
                'm-auto w-[calc(100%-2rem)] rounded-xl bg-white p-0 shadow-2xl backdrop:bg-ink/40 backdrop:backdrop-blur-[2px]',
                size === 'lg' ? 'max-w-2xl' : 'max-w-lg',
            )}
        >
            {open && (
                <div className="flex max-h-[85vh] flex-col">
                    <header className="flex items-start justify-between gap-4 border-b border-line px-6 py-4">
                        <div>
                            <h2 className="font-sans text-base font-semibold text-ink">{title}</h2>
                            {description && <p className="mt-0.5 text-sm text-stone-500">{description}</p>}
                        </div>
                        <button onClick={onClose} className="rounded p-1 text-stone-400 hover:bg-stone-100 hover:text-ink" aria-label={t('nav.close')}>
                            <X className="size-5" />
                        </button>
                    </header>
                    <div className="overflow-y-auto px-6 py-5">{children}</div>
                    {footer && <footer className="flex justify-end gap-2 border-t border-line bg-stone-50/60 px-6 py-3">{footer}</footer>}
                </div>
            )}
        </dialog>
    );
}
