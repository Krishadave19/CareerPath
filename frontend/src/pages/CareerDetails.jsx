import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ExternalLink, Bookmark, ArrowLeft, Clock, GraduationCap, BookOpen,
  FileText, Wrench, Briefcase, Wallet, TrendingUp, ShieldAlert, Layers,
  Share2, Printer, CheckCircle2,
} from "lucide-react";
import api, { errMsg } from "../services/api";
import Skeleton from "../components/Skeleton";
import CareerCard from "../components/CareerCard";
import { Reveal, SpotlightCard } from "../components/Motion";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { getCategoryMeta, formatLevel, formatStream } from "../utils/categoryMeta";

const SECTIONS = [
  { label: "Required Qualification", key: "required_qualification", icon: GraduationCap },
  { label: "Required Subjects", key: "required_subjects", icon: BookOpen },
  { label: "Entrance Examinations", key: "entrance_exams", icon: FileText },
  { label: "Skills Required", key: "skills", icon: Wrench },
  { label: "Job Roles", key: "job_roles", icon: Briefcase },
  { label: "Career Opportunities", key: "opportunities", icon: Layers },
  { label: "Salary Information", key: "salary_info", icon: Wallet },
  { label: "Higher Education Options", key: "higher_education", icon: TrendingUp },
];

export default function CareerDetails() {
  const { id } = useParams();
  const { user, savedMap, toggleSaveCareer } = useAuth();
  const toast = useToast();
  const [c, setC] = useState(null);
  const [related, setRelated] = useState([]);
  const [error, setError] = useState("");
  const isSaved = c ? !!savedMap[c.id] : false;

  useEffect(() => {
    setC(null);
    setRelated([]);
    setError("");
    api.get(`/careers/${id}`)
      .then((r) => {
        setC(r.data);
        const seen = JSON.parse(localStorage.getItem("viewed") || "[]").filter((x) => x.id !== r.data.id);
        localStorage.setItem("viewed", JSON.stringify([{ id: r.data.id, title: r.data.title }, ...seen].slice(0, 30)));
        if (r.data.category_slug) {
          api.get("/careers", { params: { category: r.data.category_slug, per_page: 4 } })
            .then((rel) => setRelated((rel.data.items || []).filter((x) => x.id !== r.data.id).slice(0, 3)))
            .catch(() => {});
        }
      })
      .catch((e) => setError(errMsg(e)));
  }, [id]);

  const handleSave = async () => {
    if (!user) return toast("Log in to save careers to your dashboard.", "error");
    try {
      const nowSaved = await toggleSaveCareer(c.id);
      toast(nowSaved ? "Career saved to your dashboard." : "Removed from saved careers.", "success");
    } catch (e) {
      toast(errMsg(e), "error");
    }
  };

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      toast("Career link copied to clipboard!", "success");
    } catch {
      toast("Could not copy link.", "error");
    }
  };

  if (error) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-14">
        <div className="glass p-8 text-center">
          <p className="font-semibold text-rose-500">{error}</p>
          <Link to="/careers" className="btn-primary mt-5"><ArrowLeft size={16} /> Back to careers</Link>
        </div>
      </div>
    );
  }

  if (!c) {
    return (
      <div className="mx-auto max-w-5xl space-y-5 px-4 py-10">
        <Skeleton className="h-44" />
        <Skeleton className="h-36" />
        <div className="grid gap-4 sm:grid-cols-2">
          <Skeleton className="h-32" /><Skeleton className="h-32" />
          <Skeleton className="h-32" /><Skeleton className="h-32" />
        </div>
      </div>
    );
  }

  const meta = getCategoryMeta(c.category_slug);
  const CatIcon = meta.icon;

  const roadmap = [
    { step: "1", label: "Meet Eligibility", text: c.required_qualification },
    { step: "2", label: "Clear Entrance Exam", text: c.entrance_exams || "Check institute or state admission process" },
    { step: "3", label: "Complete Course / Training", text: c.duration || "Duration varies by programme" },
    { step: "4", label: "Build Core Skills", text: c.skills || "Practical & domain skills" },
    { step: "5", label: "Roles & Growth", text: c.job_roles || c.higher_education || "Entry-level roles & higher studies" },
  ];

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <Link to="/careers" className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 transition hover:text-teal-600 dark:text-slate-400 dark:hover:text-emerald-300">
        <ArrowLeft size={15} /> Back to all careers
      </Link>

      <div className="glass relative mt-4 overflow-hidden p-6 sm:p-8">
        <div className={`pointer-events-none absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r ${meta.gradient}`} />
        <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold ${meta.bg} ${meta.ring} ${meta.color}`}>
                <CatIcon size={13} /> {c.category}
              </span>
              <span className="chip-neutral"><GraduationCap size={12} /> {formatLevel(c.level)}</span>
              {c.stream && <span className="chip-neutral">{formatStream(c.stream)}</span>}
              {c.duration && <span className="chip-neutral"><Clock size={12} /> {c.duration}</span>}
            </div>
            <h1 className="mt-4 text-3xl font-bold leading-tight tracking-tight sm:text-4xl">{c.title}</h1>
            <p className="mt-3 max-w-3xl text-base leading-relaxed text-slate-600 dark:text-slate-300">{c.description}</p>
          </div>
          <div className="flex shrink-0 flex-wrap gap-2 sm:flex-col print:hidden">
            <button onClick={handleSave} className={isSaved ? "btn-subtle" : "btn-primary"}>
              <Bookmark size={16} className={isSaved ? "fill-current" : ""} />
              {isSaved ? "Saved" : "Save career"}
            </button>
            {c.official_url && (
              <a href={c.official_url} target="_blank" rel="noreferrer" className="btn-jade">
                <ExternalLink size={16} /> Official portal
              </a>
            )}
            <div className="flex gap-2">
              <button onClick={copyLink} className="btn-ghost flex-1 !px-3 text-xs"><Share2 size={14} /> Share</button>
              <button onClick={() => window.print()} className="btn-ghost flex-1 !px-3 text-xs"><Printer size={14} /> Print</button>
            </div>
          </div>
        </div>
      </div>

      <Reveal className="mt-6">
        <div className="glass p-6">
          <h2 className="flex items-center gap-2 text-base font-bold">
            <CheckCircle2 size={18} className="text-teal-500 dark:text-emerald-400" /> Step-by-Step Career Roadmap
          </h2>
          <div className="mt-5 grid gap-4 md:grid-cols-5">
            {roadmap.map((r, i) => (
              <div key={r.step} className="relative rounded-2xl border border-slate-200/80 bg-slate-50/70 p-3.5 dark:border-white/[0.08] dark:bg-white/[0.03]">
                <div className="flex items-center gap-2">
                  <span className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-gradient-to-br text-xs font-extrabold text-white ${meta.gradient}`}>
                    {r.step}
                  </span>
                  <span className="text-xs font-bold">{r.label}</span>
                </div>
                <p className="mt-2 line-clamp-3 text-[11px] leading-relaxed text-slate-600 dark:text-slate-400">{r.text}</p>
                {i < roadmap.length - 1 && (
                  <span aria-hidden className="pointer-events-none hidden -right-2.5 top-1/2 h-0.5 w-2.5 -translate-y-1/2 bg-teal-400/60 md:absolute md:block" />
                )}
              </div>
            ))}
          </div>
        </div>
      </Reveal>

      <Reveal className="mt-6">
        <div className="grid gap-4 sm:grid-cols-2">
          {SECTIONS.filter((s) => c[s.key]).map(({ label, key, icon: Icon }) => (
            <SpotlightCard key={key} className="glass p-5" tiltStrength={4}>
              <div className="flex items-center gap-2.5">
                <span className={`flex h-9 w-9 items-center justify-center rounded-xl border ${meta.bg} ${meta.ring} ${meta.color}`}>
                  <Icon size={17} />
                </span>
                <h2 className="text-sm font-bold tracking-tight">{label}</h2>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">{c[key]}</p>
            </SpotlightCard>
          ))}
        </div>
      </Reveal>

      {c.eligibility?.length > 0 && (
        <Reveal className="mt-6">
          <div className="glass overflow-hidden">
            <div className="border-b border-slate-200/80 px-5 py-4 dark:border-white/[0.08]">
              <h2 className="text-base font-bold">Eligibility Summary</h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <tbody className="divide-y divide-slate-200/70 dark:divide-white/[0.07]">
                  {c.eligibility.map((e) => (
                    <tr key={e.id} className="transition hover:bg-teal-500/[0.04] dark:hover:bg-white/[0.03]">
                      <th className="w-48 px-5 py-3.5 align-top font-semibold text-slate-700 dark:text-slate-200">{e.criterion}</th>
                      <td className="px-5 py-3.5 text-slate-600 dark:text-slate-300">
                        {e.detail}
                        {e.notification_year && <span className="chip ml-2">{e.notification_year}</span>}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </Reveal>
      )}

      <div className="mt-6 flex items-start gap-2.5 rounded-2xl border border-violet-500/25 bg-violet-500/10 p-4 text-xs leading-relaxed text-slate-700 dark:text-slate-200">
        <ShieldAlert size={16} className="mt-0.5 shrink-0 text-violet-500" />
        <p>Eligibility rules, age limits, fees, exam dates, and pay scales change periodically. Confirm all requirements on the official website before making a decision or submitting an application.</p>
      </div>

      {related.length > 0 && (
        <Reveal className="mt-12 print:hidden">
          <h2 className="mb-4 text-xl font-bold">Related Careers in {c.category}</h2>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((rc) => <CareerCard key={rc.id} career={rc} />)}
          </div>
        </Reveal>
      )}
    </div>
  );
}
