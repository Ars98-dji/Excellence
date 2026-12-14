import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { errorMessage, fieldErrors, type FieldErrors } from '@/lib/api';
import { useToast } from '@/components/ui/Toast';
import i18n from '@/i18n';

/** Back-office mutation: refreshes admin data, shows a toast and exposes 422 field errors. */
export function useAdminMutation<TVars, TResult = unknown>(
    fn: (vars: TVars) => Promise<TResult>,
    successMessage?: string | ((result: TResult) => string),
    onDone?: (result: TResult) => void,
) {
    const client = useQueryClient();
    const toast = useToast();
    const [errors, setErrors] = useState<FieldErrors>({});

    const mutation = useMutation({
        mutationFn: fn,
        onSuccess: (result) => {
            setErrors({});
            client.invalidateQueries({ queryKey: ['admin'] });
            client.invalidateQueries({ queryKey: ['menu'] });
            if (successMessage) toast(typeof successMessage === 'function' ? successMessage(result) : successMessage);
            onDone?.(result);
        },
        onError: (error) => {
            const fields = fieldErrors(error);
            setErrors(fields);
            const first = Object.values(fields)[0];
            toast(first ?? errorMessage(error, i18n.t('errors.generic')), 'error');
        },
    });

    return { ...mutation, errors, clearErrors: () => setErrors({}) };
}
