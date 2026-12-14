import { createContext, useCallback, useContext, useState, type ReactNode } from 'react';
import { CheckCircle2, AlertCircle } from 'lucide-react';

type Toast = { id: number; message: string; tone: 'success' | 'error' };
const ToastContext = createContext<(message: string, tone?: Toast['tone']) => void>(() => {});

export function ToastProvider({ children }: { children: ReactNode }) {
    const [toasts, setToasts] = useState<Toast[]>([]);

    const push = useCallback((message: string, tone: Toast['tone'] = 'success') => {
        const id = Date.now() + Math.random();
        setToasts((list) => [...list, { id, message, tone }]);
        setTimeout(() => setToasts((list) => list.filter((t) => t.id !== id)), 4000);
    }, []);

    return (
        <ToastContext.Provider value={push}>
            {children}
            <div className="pointer-events-none fixed inset-x-0 bottom-4 z-[60] flex flex-col items-center gap-2 px-4" aria-live="polite">
                {toasts.map((toast) => (
                    <div key={toast.id} className="pointer-events-auto flex items-center gap-2.5 rounded-lg bg-ink px-4 py-3 text-sm text-white shadow-lg">
                        {toast.tone === 'success' ? <CheckCircle2 className="size-4 text-emerald-300" /> : <AlertCircle className="size-4 text-red-300" />}
                        {toast.message}
                    </div>
                ))}
            </div>
        </ToastContext.Provider>
    );
}

export const useToast = () => useContext(ToastContext);
