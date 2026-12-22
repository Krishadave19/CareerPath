import { useEffect, useState } from "react";
import { Link, Outlet, useLocation } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { useTranslation } from "react-i18next";
import { Compass, ExternalLink, ShieldAlert, ArrowUp, Sparkles } from "lucide-react";
import Navbar from "./Navbar";
import { AuroraBackdrop, ScrollProgress } from "../components/Motion";

const OFFICIAL_PORTALS = [
  ["National Career Service", "https://www.ncs.gov.in"],
  ["UPSC", "https://upsc.gov.in"],
  ["SSC", "https://ssc.gov.in"],
  ["NTA Exams", "https://nta.ac.in"],
  ["DGCA (Aviation)", "https://www.dgca.gov.in"],
  ["DG Shipping", "https://www.dgshipping.gov.in"],
  ["AICTE", "https://www.aicte-india.org"],
  ["Scholarship Portal (NSP)", "https://scholarships.gov.in"],
];

export default function Layout() {
  const { pathname } = useLocation();
  const { t } = useTranslation();
  const [showTop, setShowTop] = useState(false);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [pathname]);

  useEffect(() => {
    const onScroll = () => setShowTop(window.scrollY > 420);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <div className="relative flex min-h-screen flex-col">
      <AuroraBackdrop />
      <ScrollProgress />
      <Navbar />
      <motion.main
        key={pathname}
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
        className="flex-1"
      >
        <Outlet />
      </motion.main>

      <footer className="mt-20 border-t border-slate-200/80 bg-[#ebf0f4]/85 backdrop-blur-md dark:border-emerald-200/[0.08] dark:bg-[#05080d]/90">
        <div className="mx-auto max-w-7xl px-4 py-14">
          <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
            <div className="lg:col-span-1">
              <Link to="/" className="inline-flex items-center gap-2.5">
                <span
                  className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 via-teal-500 to-violet-600 text-white"
                  style={{ boxShadow: "0 3px 0 #0f766e, 0 8px 18px -6px rgba(20,184,166,0.48)" }}
                >
                  <Compass size={21} />
                </span>
                <span className="font-display text-xl font-bold tracking-tight">
                  Career<span className="text-gradient">Path</span>
                </span>
              </Link>
              <p className="mt-3.5 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                India&apos;s student career navigator: structured guidance after Class 10 and 12, entrance exams, colleges, government jobs, scholarships, and AI-assisted exploration.
              </p>
              <div className="mt-4 flex flex-wrap gap-1.5 text-[11px] font-semibold">
                <span className="chip">English</span>
                <span className="chip-emerald">हिन्दी</span>
                <span className="chip-amber">ગુજરાતી</span>
              </div>
              <Link to="/ai-advisor" className="btn-primary mt-5 !py-2 text-xs">
                <Sparkles size={14} /> Try AI Career Advisor
              </Link>
            </div>

            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-slate-200">Explore Pathways</h3>
              <ul className="mt-3.5 space-y-2 text-sm text-slate-600 dark:text-slate-400">
                <li><Link to="/after-10th" className="transition hover:text-teal-600 dark:hover:text-violet-300">{t("after10")}</Link></li>
                <li><Link to="/after-12th" className="transition hover:text-teal-600 dark:hover:text-violet-300">{t("after12")}</Link></li>
                <li><Link to="/science" className="transition hover:text-teal-600 dark:hover:text-violet-300">{t("science")}</Link></li>
                <li><Link to="/commerce" className="transition hover:text-teal-600 dark:hover:text-violet-300">{t("commerce")}</Link></li>
                <li><Link to="/arts" className="transition hover:text-teal-600 dark:hover:text-violet-300">{t("arts")}</Link></li>
                <li><Link to="/diploma" className="transition hover:text-teal-600 dark:hover:text-violet-300">{t("diploma")}</Link></li>
                <li><Link to="/iti" className="transition hover:text-teal-600 dark:hover:text-violet-300">{t("iti")}</Link></li>
                <li><Link to="/defence" className="transition hover:text-teal-600 dark:hover:text-violet-300">{t("defence")}</Link></li>
                <li><Link to="/aviation" className="transition hover:text-teal-600 dark:hover:text-violet-300">{t("aviation")}</Link></li>
                <li><Link to="/merchant-navy" className="transition hover:text-teal-600 dark:hover:text-violet-300">{t("merchantNavy")}</Link></li>
              </ul>
            </div>

            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-slate-200">Resources &amp; Account</h3>
              <ul className="mt-3.5 space-y-2 text-sm text-slate-600 dark:text-slate-400">
                <li><Link to="/careers" className="transition hover:text-emerald-600 dark:hover:text-emerald-300">{t("careers")}</Link></li>
                <li><Link to="/government-jobs" className="transition hover:text-emerald-600 dark:hover:text-emerald-300">{t("govJobs")}</Link></li>
                <li><Link to="/exams" className="transition hover:text-emerald-600 dark:hover:text-emerald-300">{t("exams")}</Link></li>
                <li><Link to="/colleges" className="transition hover:text-emerald-600 dark:hover:text-emerald-300">{t("colleges")}</Link></li>
                <li><Link to="/scholarships" className="transition hover:text-emerald-600 dark:hover:text-emerald-300">{t("scholarships")}</Link></li>
                <li><Link to="/ai-advisor" className="transition hover:text-emerald-600 dark:hover:text-emerald-300">{t("advisor")}</Link></li>
                <li><Link to="/dashboard" className="transition hover:text-emerald-600 dark:hover:text-emerald-300">{t("dashboard")}</Link></li>
                <li><Link to="/about" className="transition hover:text-emerald-600 dark:hover:text-emerald-300">About</Link></li>
                <li><Link to="/contact" className="transition hover:text-emerald-600 dark:hover:text-emerald-300">Contact</Link></li>
              </ul>
            </div>

            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-slate-200">Official Authorities</h3>
              <ul className="mt-3.5 space-y-2 text-sm text-slate-600 dark:text-slate-400">
                {OFFICIAL_PORTALS.map(([label, url]) => (
                  <li key={url}>
                    <a
                      href={url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 transition hover:text-teal-600 dark:hover:text-violet-300"
                    >
                      {label}
                      <ExternalLink size={12} className="opacity-60" />
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="mt-10 flex flex-col gap-3 rounded-2xl border border-violet-500/25 bg-violet-500/10 p-4 text-xs text-slate-700 dark:text-slate-200 sm:flex-row sm:items-center sm:justify-between">
            <p className="flex items-start gap-2 sm:items-center">
              <ShieldAlert size={16} className="mt-0.5 shrink-0 text-violet-500 sm:mt-0" />
              <span>{t("disclaimer")}</span>
            </p>
            <p className="shrink-0 font-semibold text-slate-500 dark:text-slate-400">
              © {new Date().getFullYear()} CareerPath • Built for Indian students
            </p>
          </div>
        </div>
      </footer>

      <AnimatePresence>
        {showTop && (
          <motion.button
            initial={{ opacity: 0, scale: 0.75, y: 14 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.75, y: 14 }}
            transition={{ duration: 0.22 }}
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            aria-label="Back to top"
            className="btn-primary fixed bottom-6 left-6 z-40 !h-11 !w-11 !rounded-full !p-0"
          >
            <ArrowUp size={18} />
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  );
}
