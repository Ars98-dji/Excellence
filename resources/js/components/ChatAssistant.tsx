import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Loader2, MessageCircle, RotateCcw, Send, X } from 'lucide-react';
import { api, errorMessage } from '@/lib/api';
import { cn } from '@/lib/format';

type Message = { role: 'user' | 'assistant'; text: string };

const STORAGE_KEY = 'exc_chat';
const MAX_SENT = 10;

const LINK = /\[([^\]]+)\]\((\/(?:menu|reserve))\)|(\/(?:menu|reserve))\b/g;

/** Turns the assistant's [words](/menu) links, or bare /menu and /reserve paths, into in-app links. */
function withLinks(raw: string, labels: Record<string, string>, onNavigate: () => void): ReactNode[] {
    const text = raw.replace(/\*\*/g, '');
    const nodes: ReactNode[] = [];
    let last = 0;
    for (const match of text.matchAll(LINK)) {
        const [whole, words, mdPath, barePath] = match;
        const to = mdPath ?? barePath;
        nodes.push(text.slice(last, match.index));
        nodes.push(
            <Link key={match.index} to={to} onClick={onNavigate} className="font-medium text-brass underline underline-offset-2">
                {words ?? labels[to]}
            </Link>,
        );
        last = match.index + whole.length;
    }
    nodes.push(text.slice(last));
    return nodes;
}

export default function ChatAssistant() {
    const { t, i18n } = useTranslation();
    const [open, setOpen] = useState(false);
    const [messages, setMessages] = useState<Message[]>(() => {
        try {
            return JSON.parse(sessionStorage.getItem(STORAGE_KEY) || '[]');
        } catch {
            return [];
        }
    });
    const [input, setInput] = useState('');
    const [sending, setSending] = useState(false);
    const [error, setError] = useState('');
    const listRef = useRef<HTMLDivElement>(null);
    const inputRef = useRef<HTMLTextAreaElement>(null);
    const linkLabels = i18n.language?.startsWith('en')
        ? { '/menu': 'the menu', '/reserve': 'booking page' }
        : { '/menu': 'la carte', '/reserve': 'page de réservation' };

    useEffect(() => {
        sessionStorage.setItem(STORAGE_KEY, JSON.stringify(messages));
    }, [messages]);

    useEffect(() => {
        listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: 'smooth' });
    }, [messages, sending, open]);

    useEffect(() => {
        if (open) inputRef.current?.focus();
    }, [open]);

    async function ask(question: string) {
        const text = question.trim().slice(0, 600);
        if (!text || sending) return;
        const next = [...messages, { role: 'user' as const, text }];
        setMessages(next);
        setInput('');
        setError('');
        setSending(true);
        try {
            const { data } = await api.post<{ reply: string }>('/chat', { messages: next.slice(-MAX_SENT) });
            setMessages([...next, { role: 'assistant', text: data.reply }]);
        } catch (e) {
            setError(errorMessage(e, t('chat.error')));
        } finally {
            setSending(false);
        }
    }

    function submit(e: FormEvent) {
        e.preventDefault();
        void ask(input);
    }

    const suggestions = t('chat.suggestions', { returnObjects: true }) as string[];

    return (
        <>
            {!open && (
                <button
                    type="button"
                    onClick={() => setOpen(true)}
                    className="fixed bottom-4 right-4 z-40 inline-flex h-12 items-center gap-2 rounded-full bg-ink px-4 text-sm font-medium text-white shadow-xl transition-colors hover:bg-ink-soft sm:bottom-5 sm:right-5"
                >
                    <MessageCircle className="size-5" aria-hidden />
                    <span className="hidden sm:inline">{t('chat.open')}</span>
                    <span className="sr-only sm:hidden">{t('chat.open')}</span>
                </button>
            )}

            {open && (
                <section
                    role="dialog"
                    aria-label={t('chat.title')}
                    className="fixed inset-x-0 bottom-0 z-50 flex h-[85dvh] flex-col overflow-hidden rounded-t-2xl border border-line bg-paper shadow-2xl sm:inset-x-auto sm:bottom-5 sm:right-5 sm:h-[560px] sm:w-[380px] sm:rounded-2xl"
                >
                    <header className="flex items-start justify-between gap-3 bg-ink px-4 py-3 text-white">
                        <div>
                            <p className="font-display text-lg leading-tight">{t('chat.title')}</p>
                            <p className="text-xs text-white/60">{t('chat.subtitle')}</p>
                        </div>
                        <div className="flex gap-1">
                            {messages.length > 0 && (
                                <button type="button" onClick={() => { setMessages([]); setError(''); }} className="rounded-full p-2 text-white/70 hover:bg-white/10 hover:text-white" aria-label={t('chat.reset')} title={t('chat.reset')}>
                                    <RotateCcw className="size-4" aria-hidden />
                                </button>
                            )}
                            <button type="button" onClick={() => setOpen(false)} className="rounded-full p-2 text-white/70 hover:bg-white/10 hover:text-white" aria-label={t('chat.close')}>
                                <X className="size-4" aria-hidden />
                            </button>
                        </div>
                    </header>

                    <div ref={listRef} className="flex-1 space-y-3 overflow-y-auto px-4 py-4" aria-live="polite">
                        <Bubble role="assistant">{t('chat.welcome')}</Bubble>
                        {messages.length === 0 && (
                            <div className="flex flex-wrap gap-2 pt-1">
                                {suggestions.map((s) => (
                                    <button key={s} type="button" onClick={() => void ask(s)} className="rounded-full border border-line bg-white px-3 py-1.5 text-left text-xs text-ink hover:border-brass hover:text-brass">
                                        {s}
                                    </button>
                                ))}
                            </div>
                        )}
                        {messages.map((m, i) => (
                            <Bubble key={i} role={m.role}>
                                {m.role === 'assistant' ? withLinks(m.text, linkLabels, () => setOpen(false)) : m.text}
                            </Bubble>
                        ))}
                        {sending && (
                            <p className="flex items-center gap-2 text-xs text-stone-500">
                                <Loader2 className="size-3.5 animate-spin" aria-hidden /> {t('chat.thinking')}
                            </p>
                        )}
                        {error && <p className="rounded-lg bg-danger/10 px-3 py-2 text-xs text-danger">{error}</p>}
                    </div>

                    <form onSubmit={submit} className="border-t border-line bg-white p-3">
                        <div className="flex items-end gap-2">
                            <textarea
                                ref={inputRef}
                                value={input}
                                onChange={(e) => setInput(e.target.value)}
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter' && !e.shiftKey) {
                                        e.preventDefault();
                                        void ask(input);
                                    }
                                }}
                                rows={1}
                                maxLength={600}
                                placeholder={t('chat.placeholder')}
                                aria-label={t('chat.placeholder')}
                                className="max-h-28 min-h-10 flex-1 resize-none rounded-xl border border-line bg-paper px-3 py-2.5 text-sm text-ink outline-none focus:border-brass"
                            />
                            <button type="submit" disabled={sending || !input.trim()} className="inline-flex size-10 shrink-0 items-center justify-center rounded-full bg-brass text-white hover:bg-[#8c4519] disabled:opacity-40" aria-label={t('chat.send')}>
                                <Send className="size-4" aria-hidden />
                            </button>
                        </div>
                        <p className="mt-2 text-[11px] text-stone-500">{t('chat.disclaimer')}</p>
                    </form>
                </section>
            )}
        </>
    );
}

function Bubble({ role, children }: { role: Message['role']; children: ReactNode }) {
    return (
        <div className={cn('flex', role === 'user' ? 'justify-end' : 'justify-start')}>
            <p
                className={cn(
                    'max-w-[85%] whitespace-pre-line rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed',
                    role === 'user' ? 'rounded-br-md bg-ink text-white' : 'rounded-bl-md border border-line bg-white text-ink',
                )}
            >
                {children}
            </p>
        </div>
    );
}
