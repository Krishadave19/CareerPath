import { useState } from "react";
import { Link } from "react-router-dom";
import { Compass, ShieldCheck, ExternalLink, Send, ArrowLeft } from "lucide-react";
import api, { errMsg } from "../services/api";
import { useToast } from "../context/ToastContext";

export function About() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12">
      <div className="glass p-8 sm:p-10">
        <span className="page-badge mb-3"><Compass size={13} /> Our Mission</span>
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">About Career<span className="text-gradient">Path</span></h1>
        <p className="mt-4 text-base leading-relaxed text-slate-600 dark:text-slate-300">
          CareerPath helps Indian students understand their options after Class 10 and Class 12, explore government and private sector careers, and discover entrance exams, colleges, and scholarships — in English, Hindi, and Gujarati.
        </p>
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          <div className="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-5 dark:border-white/[0.08] dark:bg-white/[0.03]">
            <ShieldCheck size={20} className="text-emerald-500" />
            <h2 className="mt-2 font-bold">Official Source First</h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              Every pathway links to official authorities like UPSC, SSC, NTA, DGCA, IMU, DG Shipping, AICTE, and the National Career Service.
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-5 dark:border-white/[0.08] dark:bg-white/[0.03]">
            <ExternalLink size={20} className="text-teal-500 dark:text-violet-300" />
            <h2 className="mt-2 font-bold">Guidance, Not Guarantees</h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              Rules, age limits, fees, and dates change every cycle. Always confirm final eligibility on the official notification before applying.
            </p>
          </div>
        </div>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link to="/careers" className="btn-primary">Explore careers</Link>
          <Link to="/ai-advisor" className="btn-jade">Try AI Advisor</Link>
        </div>
      </div>
    </div>
  );
}

export function Contact() {
  const toast = useToast();
  const [f, setF] = useState({ name: "", email: "", message: "" });
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      await api.post("/contact", f);
      toast("Message sent. Thank you for reaching out!", "success");
      setF({ name: "", email: "", message: "" });
    } catch (er) {
      toast(errMsg(er), "error");
    }
    setBusy(false);
  };

  return (
    <div className="mx-auto max-w-xl px-4 py-12">
      <div className="text-center">
        <span className="page-badge mx-auto mb-3">Get in touch</span>
        <h1 className="text-3xl font-bold tracking-tight">Contact Us</h1>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">Have feedback, a broken official link, or a career to suggest? Send us a note.</p>
      </div>
      <form onSubmit={submit} className="glass mt-7 space-y-4 p-6 sm:p-8">
        <div><label className="label">Name</label><input className="input" required value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} placeholder="Your full name" /></div>
        <div><label className="label">Email</label><input className="input" type="email" required value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} placeholder="you@example.com" /></div>
        <div><label className="label">Message</label><textarea className="input" rows={4} required value={f.message} onChange={(e) => setF({ ...f, message: e.target.value })} placeholder="How can we help?" /></div>
        <button className="btn-primary w-full py-3" disabled={busy}><Send size={15} /> {busy ? "Sending..." : "Send message"}</button>
      </form>
    </div>
  );
}

export function NotFound() {
  return (
    <div className="mx-auto max-w-lg px-4 py-24 text-center">
      <p className="font-display text-7xl font-bold text-gradient">404</p>
      <h1 className="mt-3 text-2xl font-bold">Page not found</h1>
      <p className="mt-2 text-sm text-slate-500">The page you opened doesn&apos;t exist or may have moved.</p>
      <Link to="/" className="btn-primary mt-6"><ArrowLeft size={16} /> Back to home</Link>
    </div>
  );
}
