import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Compass, Sparkles, ShieldCheck, Bookmark, ArrowRight } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { errMsg } from "../services/api";

function Shell({ title, subtitle, children }) {
  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:py-16">
      <div className="glass grid overflow-hidden lg:grid-cols-5">
        <div className="relative hidden flex-col justify-between bg-gradient-to-br from-[#0c1a24] via-[#0d1424] to-[#1d1230] p-8 text-white lg:col-span-2 lg:flex">
          <div aria-hidden className="animate-pulse-glow pointer-events-none absolute -right-12 -top-12 h-48 w-48 rounded-full bg-teal-500/35 blur-2xl" />
          <div aria-hidden className="animate-float-slow pointer-events-none absolute -bottom-12 left-0 h-44 w-44 rounded-full bg-emerald-400/25 blur-2xl" />
          <div className="relative">
            <div className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-teal-500 to-rose-500 shadow-lg">
              <Compass size={22} />
            </div>
            <h2 className="mt-5 text-2xl font-bold leading-tight">Plan your future with <span className="text-gradient">clarity.</span></h2>
            <p className="mt-2 text-sm text-slate-200/90">
              One workspace for careers after 10th &amp; 12th, exams, colleges, scholarships, and AI-matched pathways.
            </p>
          </div>
          <ul className="relative space-y-3 text-sm text-slate-200">
            <li className="flex items-center gap-2.5"><Bookmark size={16} className="text-violet-300" /> Save &amp; compare career paths</li>
            <li className="flex items-center gap-2.5"><Sparkles size={16} className="text-emerald-300" /> Keep AI Advisor recommendation history</li>
            <li className="flex items-center gap-2.5"><ShieldCheck size={16} className="text-rose-300" /> Direct links to official Indian portals</li>
          </ul>
        </div>

        <div className="p-6 sm:p-10 lg:col-span-3">
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">{title}</h1>
          <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">{subtitle}</p>
          <div className="mt-6">{children}</div>
        </div>
      </div>
    </div>
  );
}

export function Login() {
  const { login } = useAuth();
  const toast = useToast();
  const nav = useNavigate();
  const loc = useLocation();
  const [f, setF] = useState({ email: "", password: "" });
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      const u = await login(f.email, f.password);
      toast(`Welcome back, ${u.name.split(" ")[0]}!`, "success");
      nav(loc.state?.from || (u.role === "admin" ? "/admin" : "/dashboard"), { replace: true });
    } catch (er) {
      toast(errMsg(er), "error");
    }
    setBusy(false);
  };

  return (
    <Shell title="Log in to CareerPath" subtitle="Access your saved careers, progress, and AI recommendation history.">
      <form onSubmit={submit} className="space-y-4">
        <div>
          <label className="label">Email</label>
          <input className="input" type="email" required value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} placeholder="you@example.com" />
        </div>
        <div>
          <label className="label">Password</label>
          <input className="input" type="password" required value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} placeholder="Enter your password" />
        </div>
        <button className="btn-primary w-full py-3" disabled={busy}>{busy ? "Logging in..." : "Log in"} <ArrowRight size={15} /></button>
      </form>
      <p className="mt-5 text-sm text-slate-600 dark:text-slate-400">
        New to CareerPath? <Link to="/register" className="font-bold text-teal-600 hover:underline dark:text-emerald-300">Create a free account</Link>
      </p>
      <div className="mt-5 rounded-xl border border-slate-300/70 bg-slate-100/70 p-3 text-xs text-slate-500 dark:border-white/[0.08] dark:bg-white/[0.03] dark:text-slate-400">
        Admin demo account: <code className="font-semibold">admin@careerpath.local</code> / <code className="font-semibold">ChangeMe123!</code>
      </div>
    </Shell>
  );
}

export function Register() {
  const { register } = useAuth();
  const toast = useToast();
  const nav = useNavigate();
  const [f, setF] = useState({ name: "", email: "", password: "", education_level: "12th", stream: "" });
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);

  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      await register(f);
      toast("Account created. Welcome to CareerPath!", "success");
      nav("/dashboard");
    } catch (er) {
      setErrors(er?.response?.data?.details || {});
      toast(errMsg(er), "error");
    }
    setBusy(false);
  };

  const Err = ({ k }) => (errors[k] ? <p className="mt-1 text-xs text-rose-500">{errors[k]}</p> : null);

  return (
    <Shell title="Create your account" subtitle="Start saving careers and getting personalized guidance in seconds.">
      <form onSubmit={submit} className="space-y-4">
        <div><label className="label">Full name</label><input className="input" required value={f.name} onChange={set("name")} placeholder="e.g. Aarav Patel" /><Err k="name" /></div>
        <div><label className="label">Email</label><input className="input" type="email" required value={f.email} onChange={set("email")} placeholder="you@example.com" /><Err k="email" /></div>
        <div><label className="label">Password (8+ characters)</label><input className="input" type="password" required minLength={8} value={f.password} onChange={set("password")} placeholder="Create a strong password" /><Err k="password" /></div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="label">Education level</label>
            <select className="input" value={f.education_level} onChange={set("education_level")}>
              <option value="10th">Class 10</option><option value="12th">Class 12</option><option value="diploma">Diploma</option>
              <option value="graduate">Graduate</option><option value="postgraduate">Postgraduate</option>
            </select>
          </div>
          <div>
            <label className="label">Stream</label>
            <select className="input" value={f.stream} onChange={set("stream")}>
              <option value="">None / undecided</option><option value="science">Science</option><option value="commerce">Commerce</option><option value="arts">Arts</option>
            </select>
          </div>
        </div>
        <button className="btn-primary w-full py-3" disabled={busy}>{busy ? "Creating account..." : "Create account"} <ArrowRight size={15} /></button>
      </form>
      <p className="mt-5 text-sm text-slate-600 dark:text-slate-400">
        Already registered? <Link to="/login" className="font-bold text-teal-600 hover:underline dark:text-emerald-300">Log in</Link>
      </p>
    </Shell>
  );
}
