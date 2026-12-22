import { useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Sparkles, ExternalLink, ArrowRight, CheckCircle2, Target, Compass, ShieldAlert, Plus, Printer } from "lucide-react";
import api, { errMsg } from "../services/api";
import { useToast } from "../context/ToastContext";
import { getCategoryMeta } from "../utils/categoryMeta";

const INIT = {
  education_level: "", stream: "", subjects: "", favourite_subjects: "",
  interests: "", skills: "", hobbies: "", work_environment: "", budget: "", location: "", goals: "",
};

const QUICK_INTERESTS = ["Coding", "Flying", "Medicine", "Defence", "Ships", "Design", "Finance", "Law", "Teaching", "Research"];
const QUICK_SKILLS = ["Problem solving", "Communication", "Drawing", "Maths", "Leadership", "Writing"];

export default function AIAdvisor() {
  const toast = useToast();
  const [f, setF] = useState(INIT);
  const [res, setRes] = useState(null);
  const [busy, setBusy] = useState(false);

  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const appendChip = (field, word) => {
    const cur = f[field] ? f[field].split(",").map((x) => x.trim()).filter(Boolean) : [];
    if (cur.some((x) => x.toLowerCase() === word.toLowerCase())) return;
    setF({ ...f, [field]: [...cur, word].join(", ") });
  };

  const submit = async (e) => {
    e.preventDefault();
    if (!f.education_level) return toast("Choose your education level first.", "error");
    setBusy(true);
    try {
      const { data } = await api.post("/ai/recommendations", f);
      setRes(data);
      setTimeout(() => {
        document.getElementById("advisor-results")?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 100);
    } catch (er) {
      toast(errMsg(er), "error");
    }
    setBusy(false);
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <div className="relative overflow-hidden rounded-[28px] bg-gradient-to-br from-[#0c1a24] via-[#0d1424] to-[#1d1230] p-7 text-white shadow-2xl ring-1 ring-violet-300/20 sm:p-10">
        <div aria-hidden className="animate-pulse-glow pointer-events-none absolute -right-14 -top-14 h-56 w-56 rounded-full bg-teal-500/35 blur-3xl" />
        <div aria-hidden className="animate-float-slow pointer-events-none absolute -bottom-16 left-8 h-48 w-48 rounded-full bg-emerald-400/25 blur-3xl" />
        <div className="relative">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-violet-300/30 bg-violet-400/15 px-3 py-1 text-xs font-bold text-violet-200 backdrop-blur">
            <Sparkles size={13} /> Smart Career Matching
          </span>
          <h1 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">
            AI Career <span className="text-gradient">Advisor</span>
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-slate-200/90 sm:text-base">
            Tell us about your education stage, favourite subjects, interests, and skills. We match you to India&apos;s career pathways with animated match scores, reasons, and next-step goals.
          </p>
        </div>
      </div>

      <form onSubmit={submit} className="glass mt-7 grid gap-5 p-6 sm:grid-cols-2 sm:p-8 print:hidden">
        <div>
          <label className="label">Education level *</label>
          <select className="input" value={f.education_level} onChange={set("education_level")} required>
            <option value="">Select your current level</option>
            <option value="10th">Class 10</option><option value="12th">Class 12</option>
            <option value="diploma">Diploma</option><option value="graduate">Graduate</option><option value="postgraduate">Postgraduate</option>
          </select>
        </div>
        <div>
          <label className="label">Stream (if Class 12)</label>
          <select className="input" value={f.stream} onChange={set("stream")}>
            <option value="">Not applicable / undecided</option>
            <option value="science">Science</option><option value="commerce">Commerce</option><option value="arts">Arts</option>
          </select>
        </div>
        <div>
          <label className="label">Subjects you study</label>
          <input className="input" value={f.subjects} onChange={set("subjects")} placeholder="Physics, Maths, Computer Science" />
        </div>
        <div>
          <label className="label">Favourite subjects</label>
          <input className="input" value={f.favourite_subjects} onChange={set("favourite_subjects")} placeholder="Maths, English, Biology" />
        </div>

        <div className="sm:col-span-2">
          <label className="label">Interests</label>
          <input className="input" value={f.interests} onChange={set("interests")} placeholder="aeroplanes, coding, helping people, ships" />
          <div className="mt-2 flex flex-wrap gap-1.5">
            {QUICK_INTERESTS.map((w) => (
              <button
                type="button"
                key={w}
                onClick={() => appendChip("interests", w)}
                className="inline-flex items-center gap-1 rounded-full border border-slate-300/80 bg-slate-100/80 px-2.5 py-0.5 text-xs font-semibold text-slate-600 transition hover:border-teal-400 hover:text-teal-600 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-300 dark:hover:border-emerald-300/45 dark:hover:text-emerald-200"
              >
                <Plus size={11} /> {w}
              </button>
            ))}
          </div>
        </div>

        <div className="sm:col-span-2">
          <label className="label">Skills</label>
          <input className="input" value={f.skills} onChange={set("skills")} placeholder="drawing, problem solving, public speaking" />
          <div className="mt-2 flex flex-wrap gap-1.5">
            {QUICK_SKILLS.map((w) => (
              <button
                type="button"
                key={w}
                onClick={() => appendChip("skills", w)}
                className="inline-flex items-center gap-1 rounded-full border border-slate-300/80 bg-slate-100/80 px-2.5 py-0.5 text-xs font-semibold text-slate-600 transition hover:border-teal-400 hover:text-teal-600 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-300 dark:hover:border-emerald-300/45 dark:hover:text-emerald-200"
              >
                <Plus size={11} /> {w}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="label">Hobbies</label>
          <input className="input" value={f.hobbies} onChange={set("hobbies")} placeholder="gaming, reading, cricket" />
        </div>
        <div>
          <label className="label">Preferred work environment</label>
          <select className="input" value={f.work_environment} onChange={set("work_environment")}>
            <option value="">No preference</option><option>Office</option><option>Outdoors or field</option>
            <option>Laboratory</option><option>Creative studio</option><option>Uniformed services</option><option>Remote</option>
          </select>
        </div>
        <div>
          <label className="label">Education budget</label>
          <select className="input" value={f.budget} onChange={set("budget")}>
            <option value="">Not sure</option><option value="low">Low</option><option value="medium">Medium</option><option value="high">High</option>
          </select>
        </div>
        <div>
          <label className="label">Preferred location</label>
          <input className="input" value={f.location} onChange={set("location")} placeholder="Rajkot, Ahmedabad, anywhere in India" />
        </div>
        <div className="sm:col-span-2">
          <label className="label">Long-term goals</label>
          <textarea className="input" rows={2} value={f.goals} onChange={set("goals")} placeholder="Where do you want to be in 10 years?" />
        </div>

        <div className="flex flex-wrap items-center gap-3 sm:col-span-2">
          <button className="btn-primary px-6 py-3" disabled={busy}>
            <Sparkles size={16} /> {busy ? "Finding your best matches..." : "Get recommendations"}
          </button>
          <button type="button" className="btn-ghost" onClick={() => { setF(INIT); setRes(null); }}>Reset form</button>
        </div>
      </form>

      {res && (
        <div id="advisor-results" className="mt-10 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <span className="page-badge mb-2"><Compass size={13} /> Matched Results</span>
              <h2 className="text-2xl font-bold">Your Top Career Recommendations</h2>
            </div>
            <div className="flex items-center gap-2">
              <span className="chip-emerald">{res.recommendations.length} paths matched</span>
              <button onClick={() => window.print()} className="btn-ghost !py-1.5 text-xs print:hidden">
                <Printer size={14} /> Print roadmap
              </button>
            </div>
          </div>

          {res.summary && (
            <div className="glass border-l-4 border-l-teal-500 p-5 text-sm leading-relaxed">
              <p className="mb-1 text-xs font-bold uppercase tracking-wider text-teal-600 dark:text-violet-300">Advisor Summary</p>
              {res.summary}
            </div>
          )}

          {res.recommendations.length === 0 && (
            <div className="glass p-8 text-center text-sm text-slate-500">
              No careers matched your exact level and stream. Try selecting a different stream or broadening your education level.
            </div>
          )}

          <div className="space-y-4">
            {res.recommendations.map((r, idx) => {
              const meta = getCategoryMeta(r.category_slug);
              const Icon = meta.icon;
              const score = r.match_score || 50;
              return (
                <motion.div
                  key={r.id}
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.35, delay: idx * 0.06 }}
                  className="glass overflow-hidden p-5 sm:p-6"
                >
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div className="flex items-start gap-3.5">
                      <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border ${meta.bg} ${meta.ring} ${meta.color}`}>
                        <Icon size={20} />
                      </div>
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="chip-neutral font-bold">#{idx + 1}</span>
                          <span className="chip">{r.category}</span>
                          <span className="chip-emerald">{score}% match</span>
                        </div>
                        <h3 className="mt-2 text-xl font-bold">{r.title}</h3>
                      </div>
                    </div>
                    <Link to={`/careers/${r.id}`} className="btn-primary shrink-0 print:hidden">
                      Full details <ArrowRight size={15} />
                    </Link>
                  </div>

                  <div className="mt-4">
                    <div className="mb-1 flex items-center justify-between text-[11px] font-bold text-slate-500 dark:text-slate-400">
                      <span>Match strength</span>
                      <span>{score}%</span>
                    </div>
                    <div className="h-2.5 overflow-hidden rounded-full bg-slate-200 dark:bg-white/10">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${score}%` }}
                        transition={{ duration: 0.75, delay: 0.1 + idx * 0.08, ease: "easeOut" }}
                        className={`h-full rounded-full bg-gradient-to-r ${meta.gradient}`}
                      />
                    </div>
                  </div>

                  <p className="mt-4 rounded-xl border border-teal-500/15 bg-teal-500/[0.06] px-4 py-2.5 text-sm text-slate-700 dark:border-emerald-400/15 dark:bg-emerald-400/[0.06] dark:text-slate-200">
                    <b>Why it matches:</b> {r.match_reason}
                  </p>

                  {r.matched_keywords?.length > 0 && (
                    <div className="mt-3 flex flex-wrap items-center gap-1.5">
                      <span className="text-[11px] font-semibold text-slate-500">Matched tags:</span>
                      {r.matched_keywords.map((kw) => (
                        <span key={kw} className="chip-emerald !text-[11px] capitalize">{kw}</span>
                      ))}
                    </div>
                  )}

                  <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
                    <div>
                      <dt className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Qualification</dt>
                      <dd className="mt-0.5 text-slate-700 dark:text-slate-300">{r.required_qualification}</dd>
                    </div>
                    <div>
                      <dt className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Entrance Exams</dt>
                      <dd className="mt-0.5 text-slate-700 dark:text-slate-300">{r.entrance_exams}</dd>
                    </div>
                    <div>
                      <dt className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Suggested Courses</dt>
                      <dd className="mt-0.5 text-slate-700 dark:text-slate-300">{r.suggested_courses}</dd>
                    </div>
                    <div>
                      <dt className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Skills to Build</dt>
                      <dd className="mt-0.5 text-slate-700 dark:text-slate-300">{r.skills_to_build}</dd>
                    </div>
                  </dl>

                  {r.official_url && (
                    <a href={r.official_url} target="_blank" rel="noreferrer" className="btn-ghost mt-4 !py-1.5 text-xs print:hidden">
                      <ExternalLink size={13} /> Official source
                    </a>
                  )}
                </motion.div>
              );
            })}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="glass p-5">
              <h3 className="flex items-center gap-2 font-bold">
                <CheckCircle2 size={18} className="text-emerald-500" /> Short-term Goals
              </h3>
              <ul className="mt-3 space-y-2 text-sm text-slate-600 dark:text-slate-300">
                {res.short_term_goals.map((g) => (
                  <li key={g} className="flex items-start gap-2">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-500" />
                    <span>{g}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="glass p-5">
              <h3 className="flex items-center gap-2 font-bold">
                <Target size={18} className="text-teal-500 dark:text-violet-300" /> Long-term Goals
              </h3>
              <ul className="mt-3 space-y-2 text-sm text-slate-600 dark:text-slate-300">
                {res.long_term_goals.map((g) => (
                  <li key={g} className="flex items-start gap-2">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-teal-500 dark:bg-violet-300" />
                    <span>{g}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {res.alternatives.length > 0 && (
            <div className="glass p-5">
              <h3 className="text-sm font-bold">Alternative paths to consider</h3>
              <div className="mt-2.5 flex flex-wrap gap-2">
                {res.alternatives.map((a) => <span key={a} className="chip-neutral">{a}</span>)}
              </div>
            </div>
          )}

          <div className="flex items-start gap-2.5 rounded-2xl border border-violet-500/25 bg-violet-500/10 p-4 text-xs text-slate-700 dark:text-slate-200">
            <ShieldAlert size={16} className="mt-0.5 shrink-0 text-violet-500" />
            <p>{res.notes} {res.disclaimer}</p>
          </div>
        </div>
      )}
    </div>
  );
}
