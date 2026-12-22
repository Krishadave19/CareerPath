import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { motion } from "framer-motion";
import { Search, SlidersHorizontal, X, Compass, LayoutGrid, List } from "lucide-react";
import api from "../services/api";
import CareerCard from "../components/CareerCard";
import Skeleton from "../components/Skeleton";
import { getCategoryMeta, STAGE_META, formatLevel, formatStream } from "../utils/categoryMeta";

export default function Explore({ titleKey = "careers", fixed = {} }) {
  const { t } = useTranslation();
  const [sp] = useSearchParams();
  const [q, setQ] = useState(sp.get("q") || "");
  const [category, setCategory] = useState("");
  const [level, setLevel] = useState("");
  const [stream, setStream] = useState("");
  const [duration, setDuration] = useState("");
  const [view, setView] = useState("grid");
  const [page, setPage] = useState(1);
  const [cats, setCats] = useState([]);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const fixedKey = JSON.stringify(fixed);

  const stageInfo = STAGE_META[titleKey];
  const HeaderIcon = stageInfo?.icon || Compass;

  useEffect(() => { setQ(sp.get("q") || ""); }, [sp]);
  useEffect(() => { api.get("/careers/categories").then((r) => setCats(r.data)).catch(() => {}); }, []);
  useEffect(() => { setPage(1); }, [q, category, level, stream, duration, fixedKey]);

  useEffect(() => {
    setLoading(true);
    const params = { page, per_page: 12, ...fixed };
    if (q.trim()) params.q = q.trim();
    if (category && !fixed.category) params.category = category;
    if (level && !fixed.level) params.level = level;
    if (stream && !fixed.stream) params.stream = stream;
    if (duration) params.duration = `${duration} year`;
    const h = setTimeout(() => {
      api.get("/careers", { params })
        .then((r) => { setData(r.data); setError(""); })
        .catch(() => setError("Could not load careers. Make sure the backend server is running on port 5000."))
        .finally(() => setLoading(false));
    }, 220);
    return () => clearTimeout(h);
  }, [q, category, level, stream, duration, page, fixedKey]);

  const activeFilters = [
    q.trim() && { label: `Search: "${q.trim()}"`, clear: () => setQ("") },
    category && !fixed.category && { label: cats.find((c) => c.slug === category)?.name || category, clear: () => setCategory("") },
    level && !fixed.level && { label: formatLevel(level), clear: () => setLevel("") },
    stream && !fixed.stream && { label: formatStream(stream), clear: () => setStream("") },
    duration && { label: `${duration} year${duration > 1 ? "s" : ""}`, clear: () => setDuration("") },
  ].filter(Boolean);

  const clearAll = () => { setQ(""); setCategory(""); setLevel(""); setStream(""); setDuration(""); };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10">
      <div className="glass relative overflow-hidden p-6 sm:p-8">
        <div aria-hidden className="bg-grid pointer-events-none absolute inset-0 opacity-60 [mask-image:radial-gradient(ellipse_at_right,black_20%,transparent_75%)]" />
        <div className="relative flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-4">
            <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border ${stageInfo ? `${stageInfo.bg} ${stageInfo.ring} ${stageInfo.color}` : "border-teal-500/25 bg-teal-500/10 text-teal-600 dark:border-emerald-400/25 dark:bg-emerald-400/10 dark:text-emerald-300"}`}>
              <HeaderIcon size={24} />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-3xl font-bold tracking-tight">{t(titleKey)}</h1>
                {data && <span className="chip">{data.total} {data.total === 1 ? "path" : "paths"}</span>}
              </div>
              <p className="mt-1.5 max-w-2xl text-sm text-slate-600 dark:text-slate-400">
                {stageInfo?.desc || "Browse verified pathways after Class 10 & 12 across India's major sectors, exams, and degrees."}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {fixed.level && <span className="chip-neutral">{formatLevel(fixed.level)}</span>}
            {fixed.stream && <span className="chip-neutral">{formatStream(fixed.stream)}</span>}
            <div className="glass-3d inline-flex rounded-xl p-1">
              <button
                onClick={() => setView("grid")}
                aria-label="Grid view"
                className={`rounded-lg p-1.5 transition ${view === "grid" ? "bg-gradient-to-br from-teal-500 to-rose-500 text-white" : "text-slate-500 hover:text-slate-800 dark:hover:text-white"}`}
              >
                <LayoutGrid size={15} />
              </button>
              <button
                onClick={() => setView("list")}
                aria-label="List view"
                className={`rounded-lg p-1.5 transition ${view === "list" ? "bg-gradient-to-br from-teal-500 to-rose-500 text-white" : "text-slate-500 hover:text-slate-800 dark:hover:text-white"}`}
              >
                <List size={15} />
              </button>
            </div>
          </div>
        </div>
      </div>

      {!fixed.category && cats.length > 0 && (
        <div className="mt-5 flex flex-wrap gap-2">
          <button
            onClick={() => setCategory("")}
            className={`shrink-0 rounded-full border px-3.5 py-1.5 text-xs font-bold transition ${
              !category
                ? "border-teal-500 bg-gradient-to-r from-teal-500 to-violet-500 text-white shadow-sm"
                : "border-slate-300/80 bg-white/85 text-slate-600 hover:border-teal-400 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-300"
            }`}
          >
            All Categories
          </button>
          {cats.map((c) => {
            const meta = getCategoryMeta(c.slug);
            const Icon = meta.icon;
            const active = category === c.slug;
            return (
              <button
                key={c.id}
                onClick={() => setCategory(active ? "" : c.slug)}
                className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-bold transition ${
                  active
                    ? "border-teal-500 bg-gradient-to-r from-teal-500 to-violet-500 text-white shadow-sm"
                    : "border-slate-300/80 bg-white/85 text-slate-600 hover:border-teal-400 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-300"
                }`}
              >
                <Icon size={13} />
                {c.name}
              </button>
            );
          })}
        </div>
      )}

      <div className="glass mt-4 grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-5">
        <div className="relative lg:col-span-2">
          <Search size={16} className="pointer-events-none absolute left-3.5 top-3 text-slate-400" />
          <input className="input !pl-10" value={q} onChange={(e) => setQ(e.target.value)} placeholder={t("search")} aria-label="Search careers" />
        </div>
        {!fixed.category && (
          <select className="input" value={category} onChange={(e) => setCategory(e.target.value)} aria-label="Category">
            <option value="">All categories</option>
            {cats.map((c) => <option key={c.id} value={c.slug}>{c.name}</option>)}
          </select>
        )}
        {!fixed.level && (
          <select className="input" value={level} onChange={(e) => setLevel(e.target.value)} aria-label="Education level">
            <option value="">Any level</option>
            <option value="after_10th">After 10th</option>
            <option value="after_12th">After 12th</option>
          </select>
        )}
        {!fixed.stream && (
          <select className="input" value={stream} onChange={(e) => setStream(e.target.value)} aria-label="Stream">
            <option value="">Any stream</option>
            <option value="science">Science</option>
            <option value="commerce">Commerce</option>
            <option value="arts">Arts</option>
          </select>
        )}
        <select className="input" value={duration} onChange={(e) => setDuration(e.target.value)} aria-label="Duration">
          <option value="">Any duration</option>
          {[1, 2, 3, 4, 5].map((n) => <option key={n} value={n}>{n} year{n > 1 ? "s" : ""}</option>)}
        </select>
      </div>

      {activeFilters.length > 0 && (
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-500">
            <SlidersHorizontal size={13} /> Active:
          </span>
          {activeFilters.map((f) => (
            <button key={f.label} onClick={f.clear} className="chip hover:bg-teal-500/20">
              {f.label} <X size={12} />
            </button>
          ))}
          <button onClick={clearAll} className="text-xs font-bold text-teal-600 hover:underline dark:text-emerald-300">
            Clear all
          </button>
        </div>
      )}

      {error && (
        <div className="glass mt-6 border-l-4 border-l-rose-500 p-4 text-sm text-rose-600 dark:text-rose-300">{error}</div>
      )}

      <div className={view === "grid" ? "mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3" : "mt-6 space-y-3"}>
        {loading
          ? Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className={view === "grid" ? "h-72" : "h-24"} />)
          : data?.items.map((c, idx) => (
              <motion.div
                key={c.id}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.32, delay: Math.min(idx * 0.035, 0.25) }}
                className="h-full"
              >
                <CareerCard career={c} compact={view === "list"} />
              </motion.div>
            ))}
      </div>

      {!loading && data?.items.length === 0 && (
        <div className="glass mt-10 p-10 text-center">
          <Search size={32} className="mx-auto text-slate-400" />
          <h3 className="mt-3 text-lg font-bold">No matching careers</h3>
          <p className="mt-1 text-sm text-slate-500">Try clearing a filter or using a broader keyword like &quot;engineering&quot;, &quot;pilot&quot;, or &quot;commerce&quot;.</p>
          {activeFilters.length > 0 && <button onClick={clearAll} className="btn-primary mt-4">Clear all filters</button>}
        </div>
      )}

      {data && data.pages > 1 && (
        <div className="mt-10 flex items-center justify-center gap-3">
          <button className="btn-ghost" disabled={page <= 1} onClick={() => setPage(page - 1)}>Previous</button>
          <span className="chip-neutral px-3 py-1.5 text-sm">Page {page} of {data.pages}</span>
          <button className="btn-ghost" disabled={page >= data.pages} onClick={() => setPage(page + 1)}>Next</button>
        </div>
      )}
    </div>
  );
}
