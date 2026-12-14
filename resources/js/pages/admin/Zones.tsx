import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { api } from '@/lib/api';
import { money } from '@/lib/format';
import type { Zone } from '@/lib/types';
import { useUser } from '@/hooks/useAuth';
import { useAdminMutation } from '@/hooks/useAdminMutation';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { PageHeader } from '@/components/layout/DashboardLayout';
import { Button } from '@/components/ui/Button';
import { Badge, ErrorState, Skeleton } from '@/components/ui/Feedback';
import { Checkbox, Input } from '@/components/ui/Field';
import { Modal } from '@/components/ui/Modal';

type Draft = { id?: number; name: string; fee: string; min_order: string; eta_minutes: string; is_active: boolean };

function ZoneModal({ draft, onClose }: { draft: Draft; onClose: () => void }) {
    const { t } = useTranslation();
    const [form, setForm] = useState(draft);
    const save = useAdminMutation(() => {
        const payload = { ...form, fee: Number(form.fee), min_order: Number(form.min_order), eta_minutes: Number(form.eta_minutes) };
        return form.id ? api.put(`/admin/zones/${form.id}`, payload) : api.post('/admin/zones', payload);
    }, t('dashboard.zones.saved'), onClose);

    return (
        <Modal open onClose={onClose} title={form.id ? form.name : t('dashboard.zones.add')}
            footer={<><Button variant="ghost" onClick={onClose}>{t('common.cancel')}</Button><Button loading={save.isPending} onClick={() => save.mutate(undefined)}>{t('common.save')}</Button></>}>
            <div className="grid gap-4 sm:grid-cols-3">
                <Input label={t('dashboard.zones.name')} className="sm:col-span-3" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} error={save.errors.name} />
                <Input label={t('dashboard.zones.fee')} type="number" min={0} step={500} value={form.fee} onChange={(e) => setForm({ ...form, fee: e.target.value })} error={save.errors.fee} />
                <Input label={t('dashboard.zones.minOrder')} type="number" min={0} step={500} value={form.min_order} onChange={(e) => setForm({ ...form, min_order: e.target.value })} error={save.errors.min_order} />
                <Input label={t('dashboard.zones.eta')} type="number" min={10} max={180} value={form.eta_minutes} onChange={(e) => setForm({ ...form, eta_minutes: e.target.value })} error={save.errors.eta_minutes} />
                <Checkbox label={t('dashboard.zones.active')} checked={form.is_active} onChange={(e) => setForm({ ...form, is_active: e.target.checked })} />
            </div>
        </Modal>
    );
}

export default function Zones() {
    const { t } = useTranslation();
    useDocumentTitle(t('dashboard.zones.title'));
    const { data: user } = useUser();
    const isManager = user?.role === 'admin';
    const [draft, setDraft] = useState<Draft | null>(null);
    const { data, isLoading, isError, refetch } = useQuery({
        queryKey: ['admin', 'zones'],
        queryFn: async () => (await api.get<{ data: Zone[] }>('/admin/zones')).data.data,
    });
    const remove = useAdminMutation((id: number) => api.delete(`/admin/zones/${id}`), t('dashboard.zones.deleted'));

    return (
        <>
            <PageHeader title={t('dashboard.zones.title')} subtitle={t('dashboard.zones.subtitle')}
                actions={isManager && <Button onClick={() => setDraft({ name: '', fee: '1500', min_order: '7500', eta_minutes: '45', is_active: true })}><Plus className="size-4" /> {t('dashboard.zones.add')}</Button>} />
            {isError && <ErrorState onRetry={() => refetch()} />}
            {isLoading && <Skeleton className="h-72 rounded-xl" />}
            {data && (
                <div className="overflow-x-auto rounded-xl border border-line bg-white">
                    <table className="w-full text-sm">
                        <thead className="border-b border-line text-left text-xs uppercase tracking-wide text-stone-500">
                            <tr>
                                <th className="px-4 py-3 font-medium">{t('dashboard.zones.name')}</th>
                                <th className="px-4 py-3 text-right font-medium">{t('dashboard.zones.fee')}</th>
                                <th className="px-4 py-3 text-right font-medium">{t('dashboard.zones.minOrder')}</th>
                                <th className="px-4 py-3 text-right font-medium">{t('dashboard.zones.eta')}</th>
                                <th className="px-4 py-3" />
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-line">
                            {data.map((z) => (
                                <tr key={z.id} className={z.is_active ? '' : 'text-stone-400'}>
                                    <td className="px-4 py-3 font-medium">{z.name} {!z.is_active && <Badge className="ml-2">{t('dashboard.zones.active')} ✕</Badge>}</td>
                                    <td className="px-4 py-3 text-right tabular">{money(z.fee)}</td>
                                    <td className="px-4 py-3 text-right tabular">{money(z.min_order)}</td>
                                    <td className="px-4 py-3 text-right tabular">{t('common.minutes', { count: z.eta_minutes })}</td>
                                    <td className="px-4 py-3 text-right">
                                        {isManager && (
                                            <div className="inline-flex">
                                                <Button variant="ghost" size="sm" aria-label={t('common.edit')} onClick={() => setDraft({ id: z.id, name: z.name, fee: String(z.fee), min_order: String(z.min_order), eta_minutes: String(z.eta_minutes), is_active: !!z.is_active })}><Pencil className="size-4" /></Button>
                                                <Button variant="ghost" size="sm" aria-label={t('common.delete')} onClick={() => window.confirm(t('dashboard.zones.deleteConfirm', { name: z.name })) && remove.mutate(z.id)}><Trash2 className="size-4" /></Button>
                                            </div>
                                        )}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
            {draft && <ZoneModal draft={draft} onClose={() => setDraft(null)} />}
        </>
    );
}
