import { createContext, useCallback, useContext, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { CheckCircle2, AlertCircle, Info, X } from "lucide-react";

const ToastCtx = createContext(() => {});
export const useToast = () => useContext(ToastCtx);

const STYLES = {
  success: { icon: CheckCircle2, border: "!border-emerald-500/45", tint: "text-emerald-500" },
  error: { icon: AlertCircle, border: "!border-rose-500/45", tint: "text-rose-500" },
  info: { icon: Info, border: "!border-teal-500/40", tint: "text-teal-500 dark:text-violet-300" },
};

export function ToastProvider({ children }) {
  const [items, setItems] = useState([]);

  const dismiss = useCallback((id) => {
    setItems((i) => i.filter((x) => x.id !== id));
  }, []);

  const toast = useCallback((msg, type = "info") => {
    const id = Date.now() + Math.random();
    setItems((i) => [...i.slice(-3), { id, msg, type }]);
    setTimeout(() => dismiss(id), 3800);
  }, [dismiss]);

  return (
    <ToastCtx.Provider value={toast}>
      {children}
      <div className="fixed bottom-5 right-5 z-50 flex w-full max-w-sm flex-col gap-2.5 px-4 sm:px-0" role="status" aria-live="polite">
        <AnimatePresence>
          {items.map((t) => {
            const meta = STYLES[t.type] || STYLES.info;
            const Icon = meta.icon;
            return (
              <motion.div
                key={t.id}
                initial={{ opacity: 0, y: 18, scale: 0.94 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, x: 24, scale: 0.94 }}
                transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                className={`glass-strong flex items-center gap-3 px-4 py-3 text-sm ${meta.border}`}
              >
                <Icon size={18} className={`shrink-0 ${meta.tint}`} />
                <span className="flex-1 font-medium">{t.msg}</span>
                <button
                  onClick={() => dismiss(t.id)}
                  aria-label="Dismiss notification"
                  className="rounded-lg p-1 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-white/10 dark:hover:text-slate-200"
                >
                  <X size={14} />
                </button>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </ToastCtx.Provider>
  );
}
