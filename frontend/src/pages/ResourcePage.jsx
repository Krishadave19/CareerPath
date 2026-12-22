import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown, ExternalLink, Search, ShieldAlert, FileText } from "lucide-react";
import api from "../services/api";
import Skeleton from "../components/Skeleton";
import { RESOURCE_META } from "../utils/categoryMeta";

export default function ResourcePage({ titleKey, endpoint, titleField, badgeField, fields, filters = [], tabs, tabParam, note }) {
  const { t } = useTranslation();
  const [q, setQ] = useState("");
  const [extra, setExtra] = useState({});
  const [tab, setTab] = useState("");
  const [page, setPage] = useState(1);
  const [data, setData] = useState(null);
  const [open, setOpen] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const meta = RESOURCE_META[titleKey] || {};
  const HeaderIcon = meta.icon || FileText;
  const extraKey = JSON.stringify(extra);

  useEffect(() => { setPage(1); }, [q, tab, extraKey]);
  useEffect(() => {
    setLoading(true);
    const params = { q: q.trim() || undefined, page, ...extra };
    if (tab) params[tabParam] = tab;
    const h = setTimeout(() => {
      api.get(endpoint, { params })
        .then((r) => { setData(r.data); setError(""); })
        .catch(() => setError("Could not load this list. Make sure the backend server is running."))
        .finally(() => setLoading(false));
    }, 220);
    return () => clearTimeout(h);
  }, [q, tab, page, extraKey, endpoint, tabParam]);

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <div className="glass relative overflow-hidden p-6 sm:p-8">
        <div aria-hidden className="bg-grid pointer-events-none absolute inset-0 opacity-60 [mask-image:radial-gradient(ellipse_at_right,black_20%,transparent_75%)]" />
        <div className="relative flex items-start gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-teal-500/25 bg-teal-500/15 text-teal-600 dark:border-emerald-400/25 dark:bg-emerald-400/15 dark:text-emerald-300">
            <HeaderIcon size={24} />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-3xl font-bold tracking-tight">{t(titleKey)}</h1>
              {data && <span className="chip">{data.total} listed</span>}
            </div>
            {meta.subtitle && <p className="mt-1.5 max-w-2xl text-sm text-slate-600 dark:text-slate-400">{meta.subtitle}</p>}
          </div>
        </div>
      </div>

      {note && (
        <div className="mt-5 flex items-start gap-2.5 rounded-2xl border border-violet-500/30 bg-violet-500/10 p-4 text-sm text-violet-800 dark:text-violet-200">
          <ShieldAlert size={18} className="mt-0.5 shrink-0 text-violet-500" />
          <p>{note}</p>
        </div>
      )}

      {tabs && (
        <div className="mt-5 flex flex-wrap gap-2">
          {["", ...tabs].map((x) => (
            <button
              key={x}
              onClick={() => setTab(x)}
              className={tab === x ? "btn-primary !rounded-full !px-4 !py-1.5 text-xs" : "btn-ghost !rounded-full !px-4 !py-1.5 text-xs"}
            >
              {x || "All"}
            </button>
          ))}
        </div>
      )}

      <div className="glass mt-5 flex flex-wrap gap-3 p-3.5">
        <div className="relative min-w-[220px] flex-1">
          <Search size={16} className="pointer-events-none absolute left-3.5 top-3 text-slate-400" />
          <input className="input !pl-10" value={q} onChange={(e) => setQ(e.target.value)} placeholder={t("search")} aria-label="Search" />
        </div>
        {filters.map((f) => (
          <input
            key={f.name}
            className="input !w-full sm:!w-48"
            placeholder={f.placeholder}
            onChange={(e) => setExtra({ ...extra, [f.name]: e.target.value })}
            aria-label={f.placeholder}
          />
        ))}
      </div>

      {error && (
        <div className="glass mt-6 border-l-4 border-l-rose-500 p-4 text-sm text-rose-600 dark:text-rose-300">{error}</div>
      )}

      <div className="mt-5 space-y-3">
        {loading
          ? Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-20" />)
          : data?.items.map((it) => {
              const isOpen = open === it.id;
              return (
                <div
                  key={it.id}
                  className={`glass overflow-hidden transition-all ${
                    isOpen ? "border-teal-400/55 dark:border-violet-300/40" : "hover:border-slate-400/60 dark:hover:border-white/20"
                  }`}
                >
                  <button
                    className="flex w-full items-center justify-between gap-4 p-5 text-left"
                    onClick={() => setOpen(isOpen ? null : it.id)}
                    aria-expanded={isOpen}
                  >
                    <div className="min-w-0 flex-1">
                      <div className="text-base font-bold leading-snug">{it[titleField]}</div>
                      {it.department && <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">{it.department}</p>}
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {it[badgeField] && <span className="chip-emerald">{it[badgeField]}</span>}
                        {it.is_military && <span className="chip-amber">Military service</span>}
                        {it.notification_year && <span className="chip">Notification {it.notification_year}</span>}
                      </div>
                    </div>
                    <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-slate-300/80 transition-colors dark:border-white/10 ${isOpen ? "bg-teal-500/15 text-teal-600 dark:bg-violet-400/15 dark:text-violet-300" : "text-slate-400"}`}>
                      <ChevronDown size={17} className={`transition-transform duration-200 ${isOpen ? "rotate-180" : ""}`} />
                    </span>
                  </button>

                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.22 }}
                        className="overflow-hidden border-t border-slate-200/80 dark:border-white/[0.08]"
                      >
                        <div className="bg-slate-50/60 p-5 dark:bg-white/[0.02]">
                          <dl className="grid gap-3 text-sm sm:grid-cols-2">
                            {fields.filter(([, k]) => it[k]).map(([label, k]) => (
                              <div key={k} className="rounded-xl border border-slate-200/80 bg-white/80 p-3 dark:border-white/[0.07] dark:bg-white/[0.03]">
                                <dt className="text-[11px] font-bold uppercase tracking-wider text-teal-600 dark:text-emerald-300">{label}</dt>
                                <dd className="mt-1 leading-relaxed text-slate-700 dark:text-slate-200">{it[k]}</dd>
                              </div>
                            ))}
                          </dl>
                          {it.official_url && (
                            <a href={it.official_url} target="_blank" rel="noreferrer" className="btn-primary mt-4">
                              <ExternalLink size={15} /> Visit official website
                            </a>
                          )}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
      </div>

      {!loading && data?.items.length === 0 && (
        <div className="glass mt-10 p-10 text-center">
          <Search size={30} className="mx-auto text-slate-400" />
          <h3 className="mt-3 text-lg font-bold">No matching results</h3>
          <p className="mt-1 text-sm text-slate-500">Try fewer or broader keywords to explore more items.</p>
        </div>
      )}

      {data && data.pages > 1 && (
        <div className="mt-8 flex items-center justify-center gap-3">
          <button className="btn-ghost" disabled={page <= 1} onClick={() => setPage(page - 1)}>Previous</button>
          <span className="chip-neutral px-3 py-1.5 text-sm">Page {page} of {data.pages}</span>
          <button className="btn-ghost" disabled={page >= data.pages} onClick={() => setPage(page + 1)}>Next</button>
        </div>
      )}

      <p className="mt-8 text-center text-xs text-slate-500 dark:text-slate-400">{t("disclaimer")}</p>
    </div>
  );
}
