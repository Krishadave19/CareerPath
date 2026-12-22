import { Link } from "react-router-dom";
import { Bookmark, Clock, ArrowUpRight, GraduationCap } from "lucide-react";
import { useTranslation } from "react-i18next";
import { errMsg } from "../services/api";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { getCategoryMeta, formatLevel, formatStream } from "../utils/categoryMeta";
import { SpotlightCard } from "./Motion";

export default function CareerCard({ career, compact = false }) {
  const { t } = useTranslation();
  const { user, savedMap, toggleSaveCareer } = useAuth();
  const toast = useToast();
  const isSaved = !!savedMap[career.id];
  const meta = getCategoryMeta(career.category_slug);
  const Icon = meta.icon;

  const handleSave = async () => {
    if (!user) return toast("Log in to save careers to your dashboard.", "error");
    try {
      const nowSaved = await toggleSaveCareer(career.id);
      toast(nowSaved ? "Career saved to your dashboard." : "Removed from saved careers.", "success");
    } catch (e) {
      toast(errMsg(e), "error");
    }
  };

  if (compact) {
    return (
      <SpotlightCard className="glass-hover group h-full p-4">
        <div className="flex flex-wrap items-start justify-between gap-3 sm:flex-nowrap">
          <div className="flex min-w-0 items-start gap-3.5">
            <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border ${meta.bg} ${meta.ring} ${meta.color}`}>
              <Icon size={20} />
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-bold ${meta.bg} ${meta.ring} ${meta.color}`}>
                  {career.category}
                </span>
                <span className="chip-neutral !text-[10px]">{formatLevel(career.level)}</span>
                {career.stream && career.stream !== "any" && (
                  <span className="chip-neutral !text-[10px]">{formatStream(career.stream)}</span>
                )}
              </div>
              <Link to={`/careers/${career.id}`} className="mt-1.5 block font-bold leading-snug transition group-hover:text-teal-600 dark:group-hover:text-violet-300">
                {career.title}
              </Link>
              <p className="mt-1 line-clamp-1 text-xs text-slate-600 dark:text-slate-400">{career.description}</p>
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            {career.duration && (
              <span className="hidden items-center gap-1 text-xs text-slate-500 md:inline-flex">
                <Clock size={12} /> {career.duration}
              </span>
            )}
            <button
              onClick={handleSave}
              aria-label={isSaved ? t("saved") : t("save")}
              className={`flex h-9 w-9 items-center justify-center rounded-xl border transition ${
                isSaved
                  ? "border-teal-500/45 bg-teal-500/15 text-teal-600 dark:border-violet-300/45 dark:bg-violet-400/15 dark:text-violet-300"
                  : "border-slate-300 text-slate-400 hover:border-teal-400 hover:text-teal-600 dark:border-white/10 dark:hover:text-emerald-300"
              }`}
            >
              <Bookmark size={15} className={isSaved ? "fill-current" : ""} />
            </button>
            <Link to={`/careers/${career.id}`} className="btn-primary !px-3.5 !py-2 text-xs">
              {t("viewDetails")} <ArrowUpRight size={14} />
            </Link>
          </div>
        </div>
      </SpotlightCard>
    );
  }

  return (
    <SpotlightCard className="glass-hover group flex h-full flex-col p-5">
      <div className={`pointer-events-none absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r opacity-85 transition-opacity group-hover:opacity-100 ${meta.gradient}`} />

      <div className="flex h-full flex-col">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-3 ${meta.bg} ${meta.ring} ${meta.color}`}>
              <Icon size={19} />
            </div>
            <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${meta.bg} ${meta.ring} ${meta.color}`}>
              {career.category}
            </span>
          </div>
          <button
            onClick={handleSave}
            aria-label={isSaved ? t("saved") : t("save")}
            title={isSaved ? t("saved") : t("save")}
            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border transition ${
              isSaved
                ? "border-teal-500/45 bg-teal-500/15 text-teal-600 dark:border-violet-300/45 dark:bg-violet-400/15 dark:text-violet-300"
                : "border-slate-300/80 text-slate-400 hover:border-teal-400 hover:text-teal-600 dark:border-white/10 dark:hover:border-emerald-300/40 dark:hover:text-emerald-300"
            }`}
          >
            <Bookmark size={16} className={isSaved ? "fill-current" : ""} />
          </button>
        </div>

        <Link to={`/careers/${career.id}`} className="mt-4 block">
          <h3 className="text-lg font-bold leading-snug tracking-tight transition-colors group-hover:text-teal-600 dark:group-hover:text-violet-300">
            {career.title}
          </h3>
        </Link>

        <p className="mt-2 line-clamp-3 flex-1 text-sm leading-relaxed text-slate-600 dark:text-slate-300/90">
          {career.description}
        </p>

        {career.entrance_exams && (
          <p className="mt-3 line-clamp-1 rounded-xl border border-slate-200/70 bg-slate-100/70 px-3 py-1.5 text-[11px] font-medium text-slate-600 dark:border-white/[0.06] dark:bg-white/[0.04] dark:text-slate-300">
            <span className="font-bold text-teal-600 dark:text-emerald-300">Exams:</span> {career.entrance_exams}
          </p>
        )}

        <div className="mt-3.5 flex flex-wrap items-center gap-2 text-xs">
          <span className="chip-neutral">
            <GraduationCap size={12} /> {formatLevel(career.level)}
          </span>
          {career.stream && career.stream !== "any" && (
            <span className="chip-neutral">{formatStream(career.stream)}</span>
          )}
          {career.duration && (
            <span className="inline-flex items-center gap-1 text-slate-500 dark:text-slate-400">
              <Clock size={12} /> {career.duration}
            </span>
          )}
        </div>

        <div className="mt-4 border-t border-slate-200/70 pt-3.5 dark:border-white/[0.08]">
          <Link
            to={`/careers/${career.id}`}
            className="btn-primary w-full !py-2 text-xs"
          >
            {t("viewDetails")}
            <ArrowUpRight size={15} className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </Link>
        </div>
      </div>
    </SpotlightCard>
  );
}
