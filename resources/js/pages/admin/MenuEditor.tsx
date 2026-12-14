import { useRef, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { ImagePlus, Pencil, Plus, Trash2 } from 'lucide-react';
import { api } from '@/lib/api';
import { cn, money } from '@/lib/format';
import type { AdminDish, Category, DishTag } from '@/lib/types';
import { useUser } from '@/hooks/useAuth';
import { useAdminMutation } from '@/hooks/useAdminMutation';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { PageHeader } from '@/components/layout/DashboardLayout';
import { Button } from '@/components/ui/Button';
import { ErrorState, Skeleton } from '@/components/ui/Feedback';
import { Input, Select, Textarea } from '@/components/ui/Field';
import { Modal } from '@/components/ui/Modal';

const TAGS: DishTag[] = ['signature', 'vegetarian', 'spicy', 'gluten_free', 'new'];

function Toggle({ checked, onChange, label, disabled }: { checked: boolean; onChange: (v: boolean) => void; label: string; disabled?: boolean }) {
    return (
        <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-stone-600">
            <button
                type="button"
                role="switch"
                aria-checked={checked}
                aria-label={label}
                disabled={disabled}
                onClick={() => onChange(!checked)}
                className={cn('relative h-5 w-9 rounded-full transition-colors disabled:opacity-50', checked ? 'bg-emerald-600' : 'bg-stone-300')}
            >
                <span className={cn('absolute top-0.5 size-4 rounded-full bg-white shadow transition-transform', checked ? 'transtone-x-[18px]' : 'transtone-x-0.5')} />
            </button>
            <span className="hidden sm:inline">{label}</span>
        </label>
    );
}

type Draft = { id?: number; category_id: number; name: { fr: string; en: string }; description: { fr: string; en: string }; price: string; tags: DishTag[]; image?: string | null };

function DishModal({ draft, categories, onClose }: { draft: Draft; categories: Category<AdminDish>[]; onClose: () => void }) {
    const { t } = useTranslation();
    const [form, setForm] = useState(draft);
    const file = useRef<HTMLInputElement>(null);
    const save = useAdminMutation(
        () => {
            const payload = { ...form, price: Number(form.price) || 0, is_available: true, is_orderable: true };
            return form.id ? api.put(`/admin/dishes/${form.id}`, payload) : api.post('/admin/dishes', payload);
        },
        t('dashboard.menu.saved'),
        onClose,
    );
    const upload = useAdminMutation(
        (f: File) => {
            const body = new FormData();
            body.append('image', f);
            return api.post<{ data: AdminDish }>(`/admin/dishes/${form.id}/image`, body).then((r) => r.data.data);
        },
        t('dashboard.menu.saved'),
        (dish) => setForm((d) => ({ ...d, image: dish.image_small })),
    );
    const e = save.errors;

    return (
        <Modal
            open
            onClose={onClose}
            size="lg"
            title={form.id ? t('dashboard.menu.editDish') : t('dashboard.menu.newDish')}
            footer={<><Button variant="ghost" onClick={onClose}>{t('common.cancel')}</Button><Button loading={save.isPending} onClick={() => save.mutate(undefined)}>{t('common.save')}</Button></>}
        >
            <div className="grid gap-4 sm:grid-cols-2">
                {form.id && (
                    <div className="flex items-center gap-4 sm:col-span-2">
                        {form.image ? <img src={form.image} alt="" className="size-20 rounded-xl object-cover" /> : <div className="size-20 rounded-xl bg-stone-100" />}
                        <input ref={file} type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={(ev) => ev.target.files?.[0] && upload.mutate(ev.target.files[0])} />
                        <Button variant="secondary" size="sm" loading={upload.isPending} onClick={() => file.current?.click()}><ImagePlus className="size-4" /> {t('dashboard.menu.changePhoto')}</Button>
                    </div>
                )}
                <Select label={t('dashboard.menu.category')} value={form.category_id} onChange={(ev) => setForm({ ...form, category_id: Number(ev.target.value) })} error={e.category_id}>
                    {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                </Select>
                <Input label={t('dashboard.menu.price')} type="number" inputMode="numeric" min={100} step={500} value={form.price} onChange={(ev) => setForm({ ...form, price: ev.target.value })} error={e.price} />
                <Input label={t('dashboard.menu.nameFr')} value={form.name.fr} onChange={(ev) => setForm({ ...form, name: { ...form.name, fr: ev.target.value } })} error={e['name.fr']} />
                <Input label={t('dashboard.menu.nameEn')} hint={t('common.optional')} value={form.name.en} onChange={(ev) => setForm({ ...form, name: { ...form.name, en: ev.target.value } })} error={e['name.en']} />
                <Textarea label={t('dashboard.menu.descFr')} rows={2} value={form.description.fr} onChange={(ev) => setForm({ ...form, description: { ...form.description, fr: ev.target.value } })} />
                <Textarea label={t('dashboard.menu.descEn')} rows={2} value={form.description.en} onChange={(ev) => setForm({ ...form, description: { ...form.description, en: ev.target.value } })} />
                <fieldset className="sm:col-span-2">
                    <legend className="text-[13px] font-medium text-stone-700">{t('dashboard.menu.tags')}</legend>
                    <div className="mt-2 flex flex-wrap gap-2">
                        {TAGS.map((tag) => {
                            const on = form.tags.includes(tag);
                            return (
                                <button key={tag} type="button" aria-pressed={on} onClick={() => setForm({ ...form, tags: on ? form.tags.filter((x) => x !== tag) : [...form.tags, tag] })}
                                    className={cn('rounded-full border px-3 py-1 text-sm', on ? 'border-ink bg-ink text-white' : 'border-line text-stone-600')}>
                                    {t(`tags.${tag}`)}
                                </button>
                            );
                        })}
                    </div>
                </fieldset>
            </div>
        </Modal>
    );
}

export default function MenuEditor() {
    const { t } = useTranslation();
    useDocumentTitle(t('dashboard.menu.title'));
    const { data: user } = useUser();
    const isManager = user?.role === 'admin';
    const [draft, setDraft] = useState<Draft | null>(null);

    const { data, isLoading, isError, refetch } = useQuery({
        queryKey: ['admin', 'menu'],
        queryFn: async () => (await api.get<{ data: Category<AdminDish>[] }>('/admin/menu')).data.data,
    });
    const toggle = useAdminMutation(({ id, ...flags }: { id: number; is_available?: boolean; is_orderable?: boolean }) => api.patch(`/admin/dishes/${id}/availability`, flags));
    const remove = useAdminMutation((id: number) => api.delete(`/admin/dishes/${id}`), t('dashboard.menu.deleted'));

    const edit = (d: AdminDish) => setDraft({
        id: d.id, category_id: d.category_id, price: String(d.price), tags: d.tags, image: d.image_small,
        name: { fr: d.name.fr, en: d.name.en ?? '' }, description: { fr: d.description?.fr ?? '', en: d.description?.en ?? '' },
    });

    return (
        <>
            <PageHeader
                title={t('dashboard.menu.title')}
                subtitle={t('dashboard.menu.subtitle')}
                actions={isManager && data && (
                    <Button onClick={() => setDraft({ category_id: data[0].id, name: { fr: '', en: '' }, description: { fr: '', en: '' }, price: '', tags: [] })}>
                        <Plus className="size-4" /> {t('dashboard.menu.addDish')}
                    </Button>
                )}
            />
            {!isManager && user && <p className="mb-4 text-sm text-stone-500">{t('dashboard.menu.managerOnly')}</p>}
            {isError && <ErrorState onRetry={() => refetch()} />}
            {isLoading && <Skeleton className="h-96 rounded-xl" />}

            <div className="space-y-8">
                {data?.map((c) => (
                    <section key={c.id}>
                        <h2 className="mb-3 font-sans text-sm font-semibold uppercase tracking-wider text-stone-500">{c.name}</h2>
                        <ul className="divide-y divide-line overflow-hidden rounded-xl border border-line bg-white">
                            {c.dishes.map((d) => (
                                <li key={d.id} className={cn('flex items-center gap-4 p-3 sm:px-4', !d.is_available && 'bg-stone-50')}>
                                    {d.image_small ? <img src={d.image_small} alt="" className="size-12 shrink-0 rounded-lg object-cover" /> : <div className="size-12 shrink-0 rounded-lg bg-stone-100" />}
                                    <div className="min-w-0 flex-1">
                                        <p className={cn('truncate text-sm font-medium', d.is_available ? 'text-ink' : 'text-stone-400 line-through')}>{d.name.fr}</p>
                                        <p className="text-xs text-stone-500 tabular">{money(d.price)}</p>
                                    </div>
                                    <div className="flex shrink-0 items-center gap-4">
                                        <Toggle checked={d.is_available} label={t('dashboard.menu.available')} onChange={(v) => toggle.mutate({ id: d.id, is_available: v })} />
                                        <Toggle checked={d.is_orderable} label={t('dashboard.menu.delivery')} onChange={(v) => toggle.mutate({ id: d.id, is_orderable: v })} />
                                        {isManager && (
                                            <div className="flex">
                                                <Button variant="ghost" size="sm" onClick={() => edit(d)} aria-label={t('common.edit')}><Pencil className="size-4" /></Button>
                                                <Button variant="ghost" size="sm" onClick={() => window.confirm(t('dashboard.menu.deleteConfirm', { name: d.name.fr })) && remove.mutate(d.id)} aria-label={t('common.delete')}><Trash2 className="size-4" /></Button>
                                            </div>
                                        )}
                                    </div>
                                </li>
                            ))}
                        </ul>
                    </section>
                ))}
            </div>

            {draft && data && <DishModal draft={draft} categories={data} onClose={() => setDraft(null)} />}
        </>
    );
}
