import { useTranslation } from 'react-i18next';
import { ArrowRight, Bike, CalendarCheck, Clock, MapPin, Phone, ShoppingBag, UtensilsCrossed } from 'lucide-react';
import { ButtonLink } from '@/components/ui/Button';
import { Skeleton } from '@/components/ui/Feedback';
import DishCard from '@/components/order/DishCard';
import OpeningHours from '@/components/order/OpeningHours';
import { useMenu, useRestaurant } from '@/hooks/useRestaurant';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';

export default function Home() {
    const { t } = useTranslation();
    useDocumentTitle(t('home.eyebrow'));
    const { data: info } = useRestaurant();
    const { data: menu, isLoading } = useMenu();
    const signatures = menu?.flatMap((c) => c.dishes).filter((d) => d.tags.includes('signature') && d.is_available).slice(0, 4) ?? [];

    return (
        <>
            {/* Hero */}
            <section className="relative isolate overflow-hidden bg-ink">
                <img src="/images/hero.jpg" alt="" className="absolute inset-0 -z-10 size-full object-cover opacity-55" fetchPriority="high" />
                <div className="absolute inset-0 -z-10 bg-gradient-to-r from-ink via-ink/75 to-ink/10" />
                <div className="container-page py-24 sm:py-32 lg:py-40">
                    <p className="text-xs font-semibold uppercase tracking-[0.18em] text-brass-light">{t('home.eyebrow')}</p>
                    <h1 className="mt-5 max-w-2xl text-5xl text-white sm:text-6xl lg:text-7xl">{t('home.title')}</h1>
                    <p className="mt-6 max-w-xl text-lg leading-relaxed text-stone-300">{t('home.text')}</p>
                    <div className="mt-9 flex flex-wrap gap-3">
                        <ButtonLink to="/reserve" variant="brass" size="lg">{t('home.ctaReserve')}</ButtonLink>
                        <ButtonLink to="/menu" size="lg" className="border border-white/25 bg-white/10 backdrop-blur hover:bg-white/20">{t('home.ctaOrder')}</ButtonLink>
                    </div>
                    {info && (
                        <p className="mt-10 inline-flex items-center gap-2 text-sm text-stone-300">
                            <span className={`size-2 rounded-full ${info.open_now ? 'bg-emerald-400' : 'bg-stone-500'}`} aria-hidden />
                            {info.open_now ? t('hours.openNow') : t('hours.closedNow')} · {info.address}
                        </p>
                    )}
                </div>
            </section>

            {/* Signature dishes */}
            <section className="container-page py-20">
                <div className="flex flex-wrap items-end justify-between gap-4">
                    <div>
                        <p className="eyebrow">{t('home.signatureEyebrow')}</p>
                        <h2 className="mt-3 text-4xl sm:text-5xl">{t('home.signatureTitle')}</h2>
                    </div>
                    <ButtonLink to="/menu" variant="secondary">{t('home.seeMenu')} <ArrowRight className="size-4" /></ButtonLink>
                </div>
                <div className="mt-10 grid gap-4 md:grid-cols-2">
                    {isLoading
                        ? Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-36 rounded-2xl" />)
                        : signatures.map((dish) => <DishCard key={dish.id} dish={dish} />)}
                </div>
            </section>

            {/* Story */}
            <section id="story" className="scroll-mt-16 bg-sand/60">
                <div className="container-page grid items-center gap-12 py-20 lg:grid-cols-2">
                    <div className="grid grid-cols-5 gap-3">
                        <img src="/images/chef.jpg" alt="" loading="lazy" className="col-span-3 aspect-[3/4] w-full rounded-2xl object-cover" />
                        <div className="col-span-2 flex flex-col gap-3 pt-10">
                            <img src="/images/room.jpg" alt="" loading="lazy" className="aspect-square w-full rounded-2xl object-cover" />
                            <img src="/images/terrace.jpg" alt="" loading="lazy" className="aspect-square w-full rounded-2xl object-cover" />
                        </div>
                    </div>
                    <div>
                        <p className="eyebrow">{t('home.storyEyebrow')}</p>
                        <h2 className="mt-3 text-4xl sm:text-5xl">{t('home.storyTitle')}</h2>
                        <p className="mt-6 leading-relaxed text-stone-600">{t('home.storyP1')}</p>
                        <p className="mt-4 leading-relaxed text-stone-600">{t('home.storyP2')}</p>
                    </div>
                </div>
            </section>

            {/* Services */}
            <section className="container-page py-20">
                <h2 className="max-w-xl text-4xl sm:text-5xl">{t('home.servicesTitle')}</h2>
                <div className="mt-10 grid gap-5 md:grid-cols-3">
                    {[
                        { icon: UtensilsCrossed, title: 'dineTitle', text: 'dineText', to: '/reserve', cta: 'nav.reserve' },
                        { icon: Bike, title: 'deliveryTitle', text: 'deliveryText', to: '/menu', cta: 'nav.order' },
                        { icon: ShoppingBag, title: 'pickupTitle', text: 'pickupText', to: '/menu', cta: 'nav.order' },
                    ].map((s) => (
                        <div key={s.title} className="flex flex-col rounded-2xl border border-line bg-white p-7">
                            <s.icon className="size-6 text-brass" strokeWidth={1.5} />
                            <h3 className="mt-5 text-2xl">{t(`home.services.${s.title}`)}</h3>
                            <p className="mt-2 flex-1 text-sm leading-relaxed text-stone-600">{t(`home.services.${s.text}`)}</p>
                            <ButtonLink to={s.to} variant="ghost" size="sm" className="mt-5 self-start px-0 hover:bg-transparent hover:underline">{t(s.cta)} <ArrowRight className="size-4" /></ButtonLink>
                        </div>
                    ))}
                </div>
                <div className="mt-5 flex flex-col justify-between gap-4 rounded-2xl bg-ink p-7 text-white sm:flex-row sm:items-center">
                    <div>
                        <p className="font-display text-2xl">{t('home.paymentsTitle')}</p>
                        <p className="mt-1 text-sm text-stone-400">{t('home.paymentsText')}</p>
                    </div>
                    <ul className="flex flex-wrap gap-2 text-xs font-semibold">
                        {['MTN MoMo', 'Moov Money', 'Visa · Mastercard', 'PayPal'].map((p) => (
                            <li key={p} className="rounded-full border border-white/15 px-3 py-1.5 text-stone-200">{p}</li>
                        ))}
                    </ul>
                </div>
            </section>

            {/* Visit */}
            <section className="border-t border-line bg-white">
                <div className="container-page grid gap-12 py-20 lg:grid-cols-[1fr_1fr]">
                    <div>
                        <h2 className="text-4xl sm:text-5xl">{t('home.visitTitle')}</h2>
                        {info && (
                            <ul className="mt-8 space-y-4 text-stone-700">
                                <li className="flex gap-3"><MapPin className="mt-0.5 size-5 shrink-0 text-brass" strokeWidth={1.5} /> {info.address}</li>
                                <li className="flex gap-3"><Phone className="mt-0.5 size-5 shrink-0 text-brass" strokeWidth={1.5} /> <a className="hover:underline" href={`tel:${info.phone.replace(/\s/g, '')}`}>{info.phone}</a></li>
                            </ul>
                        )}
                        <div className="mt-8 flex flex-wrap gap-3">
                            <ButtonLink to="/reserve" variant="brass"><CalendarCheck className="size-4" /> {t('home.ctaReserve')}</ButtonLink>
                        </div>
                    </div>
                    <div className="rounded-2xl border border-line bg-paper p-7">
                        <p className="flex items-center gap-2 font-display text-2xl text-ink"><Clock className="size-5 text-brass" strokeWidth={1.5} /> {t('hours.title')}</p>
                        <OpeningHours className="mt-5" />
                    </div>
                </div>
            </section>
        </>
    );
}
