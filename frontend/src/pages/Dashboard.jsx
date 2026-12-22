import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Trash2, Bell, Bookmark, Compass, Sparkles, User, Clock, ArrowRight } from "lucide-react";
import api, { errMsg } from "../services/api";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import Skeleton from "../components/Skeleton";
import { SpotlightCard } from "../components/Motion";
import { formatLevel, formatStream } from "../utils/categoryMeta";

export default function Dashboard() {
  const { user, refreshSaved } = useAuth();
  const toast = useToast();
  const [saved, setSaved] = useState(null);
  const [history, setHistory] = useState([]);
  const [notes, setNotes] = useState([]);
  const [total, setTotal] = useState(0);
  const viewed = JSON.parse(localStorage.getItem("viewed") || "[]");

  useEffect(() => {
    Promise.all([api.get("/saved-careers"), api.get("/ai/history"), api.get("/notifications"), api.get("/stats")])
      .then(([s, h, n, st]) => {
        setSaved(s.data);
        setHistory(h.data);
        setNotes(n.data);
        setTotal(st.data.careers);
      })
      .catch(() => setSaved([]));
  }, []);

  const remove = async (id) => {
    try {
      await api.delete(`/saved-careers/${id}`);
      setSaved(saved.filter((s) => s.id !== id));
      refreshSaved();
      toast("Removed from saved careers.", "success");
    } catch (e) {
      toast(errMsg(e), "error");
    }
  };

  const latest = history[0]?.result.recommendations || [];
  const pct = total ? Math.min(100, Math.round((viewed.length / total) * 100)) : 0;
  const p = user.profile || {};

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <div className="glass relative overflow-hidden p-6 sm:p-8">
        <div aria-hidden className="bg-grid pointer-events-none absolute inset-0 opacity-60 [mask-image:radial-gradient(ellipse_at_right,black_20%,transparent_75%)]" />
        <div className="relative flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <span className="page-badge mb-2">Student Dashboard</span>
            <h1 className="text-3xl font-bold tracking-tight">
              Welcome back, <span className="text-gradient">{user.name.split(" ")[0]}</span>
            </h1>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              {p.education_level
                ? `Tracking pathways for ${p.education_level}${p.stream ? ` (${p.stream})` : ""}.`
                : "Complete your profile to personalize your career guidance."}
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <Link to="/ai-advisor" className="btn-primary"><Sparkles size={15} /> AI Advisor</Link>
            <Link to="/profile" className="btn-ghost"><User size={15} /> Edit profile</Link>
          </div>
        </div>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <SpotlightCard className="glass p-5" tiltStrength={5}>
          <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-slate-500">
            Saved Careers <Bookmark size={16} className="text-teal-500" />
          </div>
          <div className="mt-2 font-display text-3xl font-bold">{saved ? saved.length : "—"}</div>
        </SpotlightCard>
        <SpotlightCard className="glass p-5" tiltStrength={5}>
          <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-slate-500">
            Careers Viewed <Compass size={16} className="text-emerald-500" />
          </div>
          <div className="mt-2 font-display text-3xl font-bold">
            {viewed.length} <span className="text-sm font-medium text-slate-400">/ {total}</span>
          </div>
        </SpotlightCard>
        <SpotlightCard className="glass p-5" tiltStrength={5}>
          <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-slate-500">
            AI Runs <Sparkles size={16} className="text-rose-500" />
          </div>
          <div className="mt-2 font-display text-3xl font-bold">{history.length}</div>
        </SpotlightCard>
        <SpotlightCard className="glass p-5" tiltStrength={5}>
          <div className="text-xs font-bold uppercase tracking-wider text-slate-500">Explorer Progress</div>
          <div className="mt-3 h-2.5 overflow-hidden rounded-full bg-slate-200 dark:bg-white/10">
            <div className="h-full rounded-full bg-gradient-to-r from-teal-500 via-rose-500 to-emerald-400 transition-all duration-500" style={{ width: `${pct}%` }} />
          </div>
          <p className="mt-2 text-xs font-bold text-slate-500">{pct}% explored</p>
        </SpotlightCard>
      </div>

      <div className="mt-6 grid gap-5 lg:grid-cols-3">
        <div className="glass p-6 lg:col-span-2">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-lg font-bold">
              <Bookmark size={18} className="text-teal-500 dark:text-violet-300" /> Saved careers
            </h2>
            <Link to="/careers" className="text-xs font-bold text-teal-600 hover:underline dark:text-emerald-300">Browse more</Link>
          </div>

          {saved === null ? (
            <Skeleton className="mt-4 h-24" />
          ) : saved.length === 0 ? (
            <div className="mt-4 rounded-2xl border border-dashed border-slate-300 p-6 text-center dark:border-white/15">
              <p className="text-sm text-slate-500">Nothing saved yet. Tap the bookmark icon on any career card to keep it here.</p>
              <Link to="/careers" className="btn-primary mt-4">Explore careers</Link>
            </div>
          ) : (
            <ul className="mt-4 divide-y divide-slate-200/70 dark:divide-white/[0.07]">
              {saved.map((s) => (
                <li key={s.id} className="flex items-center justify-between gap-3 py-3">
                  <div className="min-w-0">
                    <Link to={`/careers/${s.career.id}`} className="block truncate font-bold transition hover:text-teal-600 dark:hover:text-violet-300">
                      {s.career.title}
                    </Link>
                    <div className="mt-1 flex flex-wrap gap-1.5 text-[11px]">
                      {s.career.category && <span className="chip">{s.career.category}</span>}
                      {s.career.level && <span className="chip-neutral">{formatLevel(s.career.level)}</span>}
                      {s.career.stream && s.career.stream !== "any" && <span className="chip-neutral">{formatStream(s.career.stream)}</span>}
                      {s.career.duration && <span className="inline-flex items-center gap-1 text-slate-500"><Clock size={11} /> {s.career.duration}</span>}
                    </div>
                  </div>
                  <button
                    onClick={() => remove(s.id)}
                    className="btn-ghost !h-9 !w-9 shrink-0 !p-0 text-slate-400 hover:border-rose-400/50 hover:text-rose-500"
                    aria-label="Remove saved career"
                  >
                    <Trash2 size={15} />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="space-y-5">
          <div className="glass p-5">
            <h2 className="flex items-center gap-2 font-bold"><Bell size={17} className="text-violet-500" /> Announcements</h2>
            <ul className="mt-3 space-y-2.5 text-sm">
              {notes.length ? (
                notes.slice(0, 4).map((n) => (
                  <li key={n.id} className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3 dark:border-white/[0.07] dark:bg-white/[0.03]">
                    <p className="font-bold">{n.title}</p>
                    <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-400">{n.message}</p>
                  </li>
                ))
              ) : (
                <li className="text-xs text-slate-500">No announcements right now.</li>
              )}
            </ul>
          </div>

          <div className="glass p-5">
            <h2 className="flex items-center gap-2 font-bold"><Clock size={16} className="text-emerald-500" /> Recently viewed</h2>
            <ul className="mt-3 space-y-1.5 text-sm">
              {viewed.length ? (
                viewed.slice(0, 6).map((v) => (
                  <li key={v.id}>
                    <Link to={`/careers/${v.id}`} className="flex items-center justify-between gap-2 rounded-lg px-2 py-1.5 transition hover:bg-teal-500/[0.07] dark:hover:bg-white/[0.06]">
                      <span className="truncate">{v.title}</span>
                      <ArrowRight size={13} className="shrink-0 text-slate-400" />
                    </Link>
                  </li>
                ))
              ) : (
                <li className="text-xs text-slate-500">Start exploring careers to build your history.</li>
              )}
            </ul>
          </div>
        </div>

        <div className="glass p-6 lg:col-span-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="flex items-center gap-2 text-lg font-bold"><Sparkles size={18} className="text-teal-500" /> Recommended for you</h2>
              {history.length > 0 && (
                <p className="text-xs text-slate-500">
                  {history.length} past AI run{history.length > 1 ? "s" : ""} • Latest on {new Date(history[0].created_at).toLocaleDateString()}
                </p>
              )}
            </div>
            <Link to="/ai-advisor" className="btn-primary">New AI recommendation</Link>
          </div>
          {latest.length ? (
            <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {latest.map((r) => (
                <SpotlightCard key={r.id} className="glass-hover p-4" tiltStrength={5}>
                  <Link to={`/careers/${r.id}`} className="block">
                    <span className="chip-emerald">{r.category}</span>
                    <p className="mt-2 font-bold leading-snug">{r.title}</p>
                    <p className="mt-2 line-clamp-2 text-xs text-slate-500 dark:text-slate-400">{r.match_reason}</p>
                  </Link>
                </SpotlightCard>
              ))}
            </div>
          ) : (
            <p className="mt-3 text-sm text-slate-500">Run the AI Advisor once to unlock personalized recommendations here.</p>
          )}
        </div>
      </div>
    </div>
  );
}
