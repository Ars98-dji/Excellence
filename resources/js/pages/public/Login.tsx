import { useState, type FormEvent } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { errorMessage, fieldErrors } from '@/lib/api';
import { useLogin, useUser } from '@/hooks/useAuth';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { Button } from '@/components/ui/Button';
import { Checkbox, Input } from '@/components/ui/Field';

export default function Login() {
    const { t } = useTranslation();
    useDocumentTitle(t('auth.title'));
    const navigate = useNavigate();
    const location = useLocation();
    const { data: user } = useUser();
    const login = useLogin();
    const [form, setForm] = useState({ email: '', password: '', remember: true });

    const state = location.state as { from?: string; reset?: boolean } | null;
    const from = state?.from ?? '/dashboard';
    if (user) return <Navigate to={from} replace />;

    const errors = fieldErrors(login.error);
    const submit = (e: FormEvent) => {
        e.preventDefault();
        login.mutate(form, { onSuccess: () => navigate(from, { replace: true }) });
    };

    return (
        <div className="container-page flex justify-center py-16 pb-24">
            <div className="w-full max-w-md">
                <h1 className="text-3xl">{t('auth.title')}</h1>
                <p className="mt-2 text-stone-600">{t('auth.text')}</p>


                {state?.reset && <p className="mt-6 rounded-lg bg-success/10 px-4 py-3 text-sm text-success" role="status">{t('auth.resetDone')}</p>}

                <form onSubmit={submit} className="mt-8 space-y-4 rounded-lg border border-line bg-white p-6" noValidate>
                    <Input label={t('auth.email')} type="email" autoComplete="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} error={errors.email} />
                    <Input label={t('auth.password')} type="password" autoComplete="current-password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} error={errors.password} />
                    <div className="flex items-center justify-between gap-4">
                        <Checkbox label={t('auth.remember')} checked={form.remember} onChange={(e) => setForm({ ...form, remember: e.target.checked })} />
                        <Link to="/forgot-password" className="text-sm text-stone-600 hover:text-ink hover:underline">{t('auth.forgot')}</Link>
                    </div>
                    {login.isError && !errors.email && !errors.password && <p className="text-sm text-danger">{errorMessage(login.error, t('errors.generic'))}</p>}
                    <Button type="submit" size="lg" className="w-full" loading={login.isPending}>
                        {login.isPending ? t('auth.submitting') : t('auth.submit')}
                    </Button>
                </form>
            </div>
        </div>
    );
}
