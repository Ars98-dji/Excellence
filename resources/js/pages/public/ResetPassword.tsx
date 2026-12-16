import { useState, type FormEvent } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { api, ensureCsrf, errorMessage, fieldErrors, type FieldErrors } from '@/lib/api';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Field';

export default function ResetPassword() {
    const { t } = useTranslation();
    useDocumentTitle(t('auth.resetTitle'));
    const navigate = useNavigate();
    const [params] = useSearchParams();
    const token = params.get('token') ?? '';
    const email = params.get('email') ?? '';
    const [form, setForm] = useState({ password: '', password_confirmation: '' });
    const [sending, setSending] = useState(false);
    const [errors, setErrors] = useState<FieldErrors>({});
    const [error, setError] = useState('');

    if (!token || !email) {
        return (
            <div className="container-page flex justify-center py-16 pb-24">
                <div className="w-full max-w-md">
                    <h1 className="text-3xl">{t('auth.resetTitle')}</h1>
                    <p className="mt-2 text-stone-600">{t('auth.resetBadLink')}</p>
                    <Link to="/forgot-password" className="mt-4 inline-block text-sm font-medium text-brass hover:underline">{t('auth.forgotTitle')}</Link>
                </div>
            </div>
        );
    }

    const submit = async (e: FormEvent) => {
        e.preventDefault();
        setSending(true);
        setErrors({});
        setError('');
        try {
            await ensureCsrf();
            await api.post('/reset-password', { token, email, ...form });
            navigate('/login', { replace: true, state: { reset: true } });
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
                <h1 className="text-3xl">{t('auth.resetTitle')}</h1>
                <p className="mt-2 text-stone-600">{t('auth.resetText', { email })}</p>
                <form onSubmit={submit} className="mt-8 space-y-4 rounded-lg border border-line bg-white p-6" noValidate>
                    <Input label={t('auth.newPassword')} type="password" autoComplete="new-password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} error={errors.password} hint={t('auth.passwordRule')} />
                    <Input label={t('auth.confirmPassword')} type="password" autoComplete="new-password" value={form.password_confirmation} onChange={(e) => setForm({ ...form, password_confirmation: e.target.value })} />
                    {(errors.email || (error && !errors.password)) && (
                        <p className="text-sm text-danger">
                            {errors.email ?? error} <Link to="/forgot-password" className="underline">{t('auth.forgotTitle')}</Link>
                        </p>
                    )}
                    <Button type="submit" size="lg" className="w-full" loading={sending}>{t('auth.resetSubmit')}</Button>
                </form>
            </div>
        </div>
    );
}
