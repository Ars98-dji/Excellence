import { useState, type FormEvent } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { KeyRound } from 'lucide-react';
import { errorMessage, fieldErrors } from '@/lib/api';
import { useLogin, useUser } from '@/hooks/useAuth';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { Button } from '@/components/ui/Button';
import { Checkbox, Input } from '@/components/ui/Field';

const DEMO = { email: 'demo@lexcellence-restaurant.com', password: 'demo2026' };

export default function Login() {
    const { t } = useTranslation();
    useDocumentTitle(t('auth.title'));
    const navigate = useNavigate();
    const location = useLocation();
    const { data: user } = useUser();
    const login = useLogin();
    const [form, setForm] = useState({ email: '', password: '', remember: true });

    const from = (location.state as { from?: string } | null)?.from ?? '/dashboard';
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

                <div className="mt-8 rounded-lg border border-brass/40 bg-sand/60 p-4">
                    <p className="flex items-center gap-2 text-sm font-semibold text-ink"><KeyRound className="size-4 text-brass" /> {t('auth.demoTitle')}</p>
                    <p className="mt-1 text-sm text-stone-600">{t('auth.demoText')}</p>
                    <p className="mt-2 font-mono text-xs text-stone-700">{DEMO.email} · {DEMO.password}</p>
                    <Button variant="secondary" size="sm" className="mt-3" onClick={() => setForm({ ...form, ...DEMO })}>{t('auth.useDemo')}</Button>
                </div>

                <form onSubmit={submit} className="mt-6 space-y-4 rounded-lg border border-line bg-white p-6" noValidate>
                    <Input label={t('auth.email')} type="email" autoComplete="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} error={errors.email} />
                    <Input label={t('auth.password')} type="password" autoComplete="current-password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} error={errors.password} />
                    <Checkbox label={t('auth.remember')} checked={form.remember} onChange={(e) => setForm({ ...form, remember: e.target.checked })} />
                    {login.isError && !errors.email && !errors.password && <p className="text-sm text-danger">{errorMessage(login.error, t('errors.generic'))}</p>}
                    <Button type="submit" size="lg" className="w-full" loading={login.isPending}>
                        {login.isPending ? t('auth.submitting') : t('auth.submit')}
                    </Button>
                </form>
            </div>
        </div>
    );
}
