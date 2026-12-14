import { forwardRef, useId, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes } from 'react';
import { cn } from '@/lib/format';

const control =
    'block w-full rounded-md border border-line bg-white px-3 text-sm text-ink placeholder:text-stone-400 transition-colors focus:border-ink focus:outline-none focus:ring-2 focus:ring-ink/10 disabled:bg-stone-50 aria-[invalid=true]:border-danger';

interface WrapperProps {
    label?: ReactNode;
    hint?: ReactNode;
    error?: string;
    className?: string;
    children: (id: string, describedBy?: string) => ReactNode;
}

function FieldWrapper({ label, hint, error, className, children }: WrapperProps) {
    const id = useId();
    const describedBy = error ? `${id}-error` : hint ? `${id}-hint` : undefined;
    return (
        <div className={cn('flex flex-col gap-1.5', className)}>
            {label && (
                <label htmlFor={id} className="text-[13px] font-medium text-stone-700">
                    {label}
                </label>
            )}
            {children(id, describedBy)}
            {error ? (
                <p id={`${id}-error`} className="text-xs text-danger">{error}</p>
            ) : hint ? (
                <p id={`${id}-hint`} className="text-xs text-stone-500">{hint}</p>
            ) : null}
        </div>
    );
}

type Common = { label?: ReactNode; hint?: ReactNode; error?: string; wrapperClassName?: string };

export const Input = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement> & Common>(function Input(
    { label, hint, error, wrapperClassName, className, ...props },
    ref,
) {
    return (
        <FieldWrapper label={label} hint={hint} error={error} className={wrapperClassName}>
            {(id, describedBy) => (
                <input ref={ref} id={id} aria-invalid={!!error} aria-describedby={describedBy} className={cn(control, 'h-10', className)} {...props} />
            )}
        </FieldWrapper>
    );
});

export const Select = forwardRef<HTMLSelectElement, SelectHTMLAttributes<HTMLSelectElement> & Common>(function Select(
    { label, hint, error, wrapperClassName, className, children, ...props },
    ref,
) {
    return (
        <FieldWrapper label={label} hint={hint} error={error} className={wrapperClassName}>
            {(id, describedBy) => (
                <select ref={ref} id={id} aria-invalid={!!error} aria-describedby={describedBy} className={cn(control, 'h-10 pr-8', className)} {...props}>
                    {children}
                </select>
            )}
        </FieldWrapper>
    );
});

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaHTMLAttributes<HTMLTextAreaElement> & Common>(function Textarea(
    { label, hint, error, wrapperClassName, className, rows = 4, ...props },
    ref,
) {
    return (
        <FieldWrapper label={label} hint={hint} error={error} className={wrapperClassName}>
            {(id, describedBy) => (
                <textarea ref={ref} id={id} rows={rows} aria-invalid={!!error} aria-describedby={describedBy} className={cn(control, 'py-2.5', className)} {...props} />
            )}
        </FieldWrapper>
    );
});

export function Checkbox({ label, className, ...props }: InputHTMLAttributes<HTMLInputElement> & { label: ReactNode }) {
    return (
        <label className={cn('inline-flex cursor-pointer items-center gap-2.5 text-sm text-stone-700', className)}>
            <input type="checkbox" className="size-4 rounded border-stone-300 accent-ink" {...props} />
            {label}
        </label>
    );
}
