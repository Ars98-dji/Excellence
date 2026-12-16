import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { api, ensureCsrf, errorMessage, fieldErrors, type FieldErrors } from '@/lib/api';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Field';

export default function ForgotPassword() {
    const { t } = useTranslation();
    useDocumentTitle(t('auth.forgotTitle'));
    const [email, setEmail] = useState('');
    const [sending, setSending] = useState(false);
    const [sent, setSent] = useState('');
    const [errors, setErrors] = useState<FieldErrors>({});
    const [error, setError] = useState('');

    const submit = async (e: FormEvent) => {
        e.preventDefault();
        setSending(true);
        setErrors({});
        setError('');
        try {
            await ensureCsrf();
            const { data } = await api.post<{ message: string }>('/forgot-password', { email });
            setSent(data.message);
        } catch (err) {
            setErrors(fieldErrors(err));
            setError(errorMessage(err, t('errors.generic')));
        } finally {
            setSending(false);
        }
    };

    return (
        <div className="container-page flex justify-center py-16 pb-24">
            <div className="w-full max-w-md">
                <h1 className="text-3xl">{t('auth.forgotTitle')}</h1>
                <p className="mt-2 text-stone-600">{t('auth.forgotText')}</p>
                {sent ? (
                    <div className="mt-8 rounded-lg border border-line bg-white p-6">
                        <p className="text-sm text-ink" role="status">{sent}</p>
                        <Link to="/login" className="mt-4 inline-block text-sm font-medium text-brass hover:underline">{t('auth.backToLogin')}</Link>
                    </div>
                ) : (
                    <form onSubmit={submit} className="mt-8 space-y-4 rounded-lg border border-line bg-white p-6" noValidate>
                        <Input label={t('auth.email')} type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} error={errors.email} />
                        {error && !errors.email && <p className="text-sm text-danger">{error}</p>}
                        <Button type="submit" size="lg" className="w-full" loading={sending}>{t('auth.forgotSubmit')}</Button>
                        <Link to="/login" className="block text-center text-sm text-stone-600 hover:text-ink">{t('auth.backToLogin')}</Link>
                    </form>
                )}
            </div>
        </div>
    );
}
