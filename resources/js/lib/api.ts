import axios, { AxiosError } from 'axios';
import i18n from '@/i18n';

/**
 * Same-origin API client. Laravel sets the XSRF-TOKEN cookie and axios echoes it
 * back automatically, so session auth works without tokens in localStorage.
 */
export const api = axios.create({
    baseURL: '/api',
    withCredentials: true,
    withXSRFToken: true,
    headers: { Accept: 'application/json', 'X-Requested-With': 'XMLHttpRequest' },
});

api.interceptors.request.use((config) => {
    config.headers['X-Locale'] = i18n.language?.slice(0, 2) || 'fr';
    return config;
});

export type FieldErrors = Record<string, string>;

/** Flattens Laravel's 422 payload into { field: firstMessage }. */
export function fieldErrors(error: unknown): FieldErrors {
    if (error instanceof AxiosError && error.response?.status === 422) {
        const errors = (error.response.data?.errors ?? {}) as Record<string, string[]>;
        return Object.fromEntries(Object.entries(errors).map(([k, v]) => [k, v[0]]));
    }
    return {};
}

export function errorMessage(error: unknown, fallback: string): string {
    if (error instanceof AxiosError) {
        if (error.response?.status === 429) return i18n.t('errors.throttled');
        const message = error.response?.data?.message;
        if (typeof message === 'string' && error.response?.status !== 500) return message;
    }
    return fallback;
}

/** First call of the session must fetch the CSRF cookie before a POST. */
export async function ensureCsrf(): Promise<void> {
    if (!document.cookie.includes('XSRF-TOKEN')) {
        await axios.get('/api/session', { withCredentials: true });
    }
}
