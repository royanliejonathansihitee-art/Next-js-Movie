'use client';
import { createContext, useContext, useState, useCallback, ReactNode } from 'react';

interface Toast { id: number; msg: string; type: 'add' | 'remove'; }
interface ToastCtx { toast: (msg: string, type: 'add' | 'remove') => void; }
const Ctx = createContext<ToastCtx>({ toast: () => {} });

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const toast = useCallback((msg: string, type: 'add' | 'remove') => {
    const id = Date.now();
    setToasts(p => [...p, { id, msg, type }]);
    setTimeout(() => setToasts(p => p.filter(t => t.id !== id)), 3200);
  }, []);

  return (
    <Ctx.Provider value={{ toast }}>
      {children}
      <div className="fixed bottom-6 right-6 z-[200] flex flex-col gap-2 pointer-events-none">
        {toasts.map(t => (
          <div key={t.id} className="animate-toast glass rounded-2xl px-5 py-3 flex items-center gap-3 text-sm font-semibold shadow-2xl pointer-events-auto" style={{ fontFamily: 'var(--font-body)', color: 'var(--text-primary)' }}>
            <span className="text-base">{t.type === 'add' ? '✦' : '✕'}</span>
            <span>{t.msg}</span>
            <span className="ml-1 text-xs px-2 py-0.5 rounded-full" style={{ background: t.type === 'add' ? 'var(--accent)' : 'rgba(239,68,68,0.2)', color: t.type === 'add' ? '#fff' : '#f87171' }}>
              {t.type === 'add' ? 'Added' : 'Removed'}
            </span>
          </div>
        ))}
      </div>
    </Ctx.Provider>
  );
}
export const useToast = () => useContext(Ctx);