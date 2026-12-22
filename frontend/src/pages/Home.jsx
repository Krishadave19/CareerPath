import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { useTranslation } from "react-i18next";
import {
  Search, Sparkles, ArrowRight, Compass, ShieldCheck, BookOpen,
  Building2, Award, FileText, Briefcase, Ship, Shield, ChevronRight,
  ChevronDown, Target, CheckCircle2, Plane, Cpu, HelpCircle,
  GraduationCap, ExternalLink, Layers,
} from "lucide-react";
import api from "../services/api";
import Counter from "../components/Counter";
import CareerCard from "../components/CareerCard";
import Skeleton from "../components/Skeleton";
import Hero3D from "../components/Hero3D";
import { Reveal, Stagger, StaggerItem, SpotlightCard, Marquee } from "../components/Motion";
import { STAGES } from "../routes/config";
import { STAGE_META } from "../utils/categoryMeta";

const QUICK_SEARCHES = ["Pilot", "Engineering", "NEET", "Merchant Navy", "NDA", "CA", "Diploma", "ITI"];

const OFFICIAL_MARQUEE = [
  { name: "UPSC", tag: "Civil & Defence", url: "https://www.upsc.gov.in" },
  { name: "NTA", tag: "JEE • NEET • CUET", url: "https://nta.ac.in" },
  { name: "SSC", tag: "Central Govt Jobs", url: "https://ssc.gov.in" },
  { name: "DGCA", tag: "Aviation & Pilot", url: "https://www.dgca.gov.in" },
  { name: "IMU", tag: "Merchant Navy", url: "https://www.imu.edu.in" },
  { name: "DG Shipping", tag: "Maritime Rules", url: "https://www.dgshipping.gov.in" },
  { name: "AICTE", tag: "Technical Edu", url: "https://www.aicte-india.org" },
  { name: "ICAI", tag: "Chartered Accountancy", url: "https://www.icai.org" },
  { name: "NMC", tag: "Medical Council", url: "https://www.nmc.org.in" },
  { name: "NIFT", tag: "Fashion & Design", url: "https://www.nift.ac.in" },
  { name: "IBPS", tag: "Banking Exams", url: "https://www.ibps.in" },
  { name: "NCS", tag: "National Career Service", url: "https://www.ncs.gov.in" },
  { name: "NSP", tag: "Scholarships", url: "https://scholarships.gov.in" },
];

const ROADMAP_TABS = [
  {
    id: "10th",
    label: "After Class 10",
    link: "/after-10th",
    summary: "Four major routes open right after Class 10 depending on whether you prefer academic study or early hands-on skills.",
    tracks: [
      { title: "Academic Streams (11–12)", path: ["Class 10", "Science / Commerce / Arts", "Entrance Exams", "UG Degree / Officer Entry"], color: "from-teal-500 to-violet-400" },
      { title: "Polytechnic Diploma", path: ["Class 10", "3-yr Engineering Diploma", "Job or Lateral Entry", "B.Tech (2nd Year)"], color: "from-emerald-500 to-teal-400" },
      { title: "ITI & Apprenticeships", path: ["Class 10", "6m–2yr Trade Course", "NCVT Certificate", "Skilled Technician / PSU"], color: "from-lime-500 to-emerald-500" },
      { title: "Merchant Navy GP Rating", path: ["Class 10", "Pre-Sea Training", "DG Shipping CDC", "Crew on Cargo Ships"], color: "from-teal-500 to-emerald-400" },
    ],
  },
  {
    id: "science",
    label: "12th Science",
    link: "/science",
    summary: "PCM, PCB, or PCMB unlocks India's broadest technical, medical, aviation, maritime, and defence career options.",
    tracks: [
      { title: "Engineering & AI", path: ["12th PCM", "JEE / GUJCET / CET", "B.Tech / BCA / B.S.", "Software, AI, Core Engg"], color: "from-emerald-500 to-teal-400" },
      { title: "Medical & Healthcare", path: ["12th PCB", "NEET-UG", "MBBS / BDS / Pharmacy", "Doctor, Surgeon, Pharma"], color: "from-rose-500 to-teal-400" },
      { title: "Pilot & Aviation", path: ["12th PCM + Medical", "DGCA Ground Exams", "Flying School (CPL)", "Airline Pilot / Instructor"], color: "from-violet-400 to-teal-500" },
      { title: "Defence & Merchant Navy", path: ["12th PCM", "NDA / IMU CET", "Academy / Marine Degree", "Officer or Deck/Engine Cadet"], color: "from-teal-600 to-rose-500" },
    ],
  },
  {
    id: "commerce",
    label: "12th Commerce",
    link: "/commerce",
    summary: "Ideal for accounting, taxation, finance, corporate law, banking, analytics, and management careers.",
    tracks: [
      { title: "Chartered Accountancy", path: ["12th Any", "CA Foundation", "Inter + Articleship", "CA Final • Audit / Tax"], color: "from-violet-500 to-teal-500" },
      { title: "CS & Cost Accounting", path: ["12th Commerce", "ICSI / ICMAI Entry", "Executive & Prof.", "Compliance / Cost Officer"], color: "from-fuchsia-500 to-violet-500" },
      { title: "Management & Finance", path: ["12th", "CUET / IPMAT", "B.Com / BBA / Econ", "MBA (CAT) / Analyst"], color: "from-emerald-500 to-teal-500" },
      { title: "Banking & Gov Sector", path: ["12th", "Graduation", "IBPS / SBI / SSC CGL", "Bank PO / Govt Officer"], color: "from-rose-500 to-violet-500" },
    ],
  },
  {
    id: "arts",
    label: "12th Arts",
    link: "/arts",
    summary: "Flexible, high-impact pathways into Civil Services, Law, Design, Psychology, Journalism, and Education.",
    tracks: [
      { title: "Civil Services (IAS/IPS)", path: ["12th Arts", "BA / Any Degree", "UPSC Prelims & Mains", "Interview • IAS / IPS / IFS"], color: "from-teal-500 to-rose-500" },
      { title: "Integrated Law", path: ["12th Any", "CLAT / AILET", "5-yr BA LLB (NLU)", "Advocate / Judiciary"], color: "from-fuchsia-500 to-teal-500" },
      { title: "Design & Media", path: ["12th Any", "NID / NIFT / UCEED", "B.Des / BJMC", "UI-UX, Fashion, Journalist"], color: "from-pink-500 to-violet-400" },
      { title: "Psychology & Teaching", path: ["12th", "BA / B.El.Ed", "MA / B.Ed + CTET", "Counsellor / Educator"], color: "from-teal-500 to-emerald-400" },
    ],
  },
];

const NAVY_COMPARE = [
  { aspect: "Nature of Career", indianNavy: "Military service — defends India's maritime borders", merchantNavy: "Commercial shipping — transports cargo, oil & goods globally" },
  { aspect: "Governing Authority", indianNavy: "Ministry of Defence (Government of India)", merchantNavy: "DG Shipping & Indian Maritime University (IMU)" },
  { aspect: "Main Entry Routes", indianNavy: "NDA, CDS, INET, SSR/MR, Agniveer (Navy)", merchantNavy: "IMU CET, DNS, B.Sc Nautical, B.Tech Marine, GP Rating" },
  { aspect: "Training & Life", indianNavy: "Naval Academy discipline, armed forces postings", merchantNavy: "Pre-sea course & contract-based international voyages" },
  { aspect: "Best Starting Link", indianNavy: "joinindiannavy.gov.in", merchantNavy: "dgshipping.gov.in / imu.edu.in" },
];

const STEPS = [
  {
    num: "01",
    icon: Compass,
    title: "Pick your stage",
    desc: "Explore structured routes after Class 10 or 12 across Science, Commerce, Arts, Diploma, ITI, Defence, and Aviation.",
    color: "from-teal-500 to-violet-400",
  },
  {
    num: "02",
    icon: Sparkles,
    title: "Match with AI Advisor",
    desc: "Add subjects, hobbies, and strengths to receive ranked career suggestions with match scores and clear reasoning.",
    color: "from-rose-500 to-teal-400",
  },
  {
    num: "03",
    icon: ShieldCheck,
    title: "Verify & apply officially",
    desc: "Cross-check eligibility, exam patterns, and notifications directly on official government & regulatory portals.",
    color: "from-emerald-500 to-teal-400",
  },
];

const RESOURCES_STRIP = [
  { to: "/government-jobs", icon: Briefcase, label: "Government Jobs", desc: "Defence, UPSC & SSC paths", tone: "text-teal-600 dark:text-violet-300 bg-teal-500/15 border-teal-500/25" },
  { to: "/exams", icon: FileText, label: "Entrance Exams", desc: "16 major Indian exams", tone: "text-emerald-600 dark:text-emerald-300 bg-emerald-500/15 border-emerald-500/25" },
  { to: "/colleges", icon: Building2, label: "Colleges", desc: "15+ reputed institutes", tone: "text-teal-600 dark:text-teal-300 bg-teal-500/15 border-teal-500/25" },
  { to: "/scholarships", icon: Award, label: "Scholarships", desc: "8 merit & govt portals", tone: "text-rose-600 dark:text-rose-300 bg-rose-500/15 border-rose-500/25" },
];

const FAQS = [
  {
    q: "What are the best options right after Class 10?",
    a: "You can choose Class 11–12 streams (Science, Commerce, or Arts), a 3-year Polytechnic Diploma for faster technical entry, ITI trades for hands-on apprenticeships, or pre-sea courses like GP Rating for Merchant Navy.",
  },
  {
    q: "Is the Merchant Navy part of the Indian Navy?",
    a: "No. The Indian Navy is a military branch under the Ministry of Defence. The Merchant Navy is commercial shipping regulated by DG Shipping, carrying cargo and fuel across international routes.",
  },
  {
    q: "Can Arts or Commerce students become IAS/IPS officers or lawyers?",
    a: "Yes! UPSC Civil Services accepts a bachelor's degree in any discipline, and integrated 5-year law (CLAT / AILET) is open to students from Science, Commerce, or Arts after Class 12.",
  },
  {
    q: "How does the AI Career Advisor choose recommendations?",
    a: "It matches your education level, stream, subjects, interests, skills, and goals against our curated database of Indian careers, explaining why each career fits and listing exams plus short/long-term goals.",
  },
  {
    q: "Where can I find genuine government scholarships?",
    a: "Visit our Scholarships section for direct official links including the National Scholarship Portal (NSP), AICTE Pragati & Saksham, Digital Gujarat, MYSY, INSPIRE, and Central Sector schemes.",
  },
  {
    q: "Are dates, fees, and eligibility rules guaranteed to be exact?",
    a: "CareerPath provides structured guidance only. Recruitment rules, age limits, fees, and exam dates change every cycle — always verify the final details on the official website linked on each page.",
  },
];

const FLOAT_CARDS = [
  { icon: Plane, title: "Commercial Pilot", sub: "PCM • DGCA", tone: "text-violet-500 bg-violet-500/15 border-violet-400/35", pos: "top-6 -left-2", anim: "animate-float" },
  { icon: Cpu, title: "AI & Data Science", sub: "JEE • B.Tech", tone: "text-emerald-400 bg-emerald-500/15 border-emerald-400/35", pos: "top-16 -right-2", anim: "animate-float-delayed" },
  { icon: Shield, title: "NDA Officer", sub: "UPSC • SSB", tone: "text-teal-400 bg-teal-500/15 border-teal-400/35", pos: "bottom-20 -left-3", anim: "animate-float-slow" },
  { icon: Ship, title: "Merchant Navy", sub: "IMU CET", tone: "text-teal-400 bg-teal-500/15 border-teal-400/35", pos: "bottom-10 right-0", anim: "animate-float" },
];

export default function Home() {
  const { t } = useTranslation();
  const nav = useNavigate();
  const [q, setQ] = useState("");
  const [stats, setStats] = useState(null);
  const [featured, setFeatured] = useState(null);
  const [exams, setExams] = useState([]);
  const [roadmapTab, setRoadmapTab] = useState("10th");
  const [openFaq, setOpenFaq] = useState(0);

  useEffect(() => {
    api.get("/stats").then((r) => setStats(r.data)).catch(() => {});
    api.get("/careers", { params: { per_page: 6 } }).then((r) => setFeatured(r.data.items)).catch(() => setFeatured([]));
    api.get("/exams", { params: { per_page: 6 } }).then((r) => setExams(r.data.items || [])).catch(() => {});
  }, []);

  const statItems = stats
    ? [
        { label: "Career Paths", value: stats.careers, icon: Compass, color: "text-teal-500 dark:text-violet-300" },
        { label: "Government Jobs", value: stats.government_jobs, icon: Briefcase, color: "text-violet-500 dark:text-teal-300" },
        { label: "Entrance Exams", value: stats.exams, icon: FileText, color: "text-emerald-600 dark:text-emerald-300" },
        { label: "Colleges", value: stats.colleges, icon: Building2, color: "text-teal-600 dark:text-teal-300" },
        { label: "Scholarships", value: stats.scholarships, icon: Award, color: "text-rose-500 dark:text-rose-300" },
      ]
    : [];

  const activeRoadmap = ROADMAP_TABS.find((r) => r.id === roadmapTab) || ROADMAP_TABS[0];

  return (
    <div className="overflow-x-clip">
      {/* HERO */}
      <section className="relative overflow-hidden px-4 pb-16 pt-10 sm:pb-24 sm:pt-16">
        <div aria-hidden className="bg-grid pointer-events-none absolute inset-0 [mask-image:radial-gradient(ellipse_at_center,black_38%,transparent_78%)]" />

        <div className="relative mx-auto grid max-w-7xl items-center gap-8 lg:grid-cols-12">
          {/* Left Copy */}
          <div className="text-center lg:col-span-7 lg:text-left">
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
              className="page-badge mx-auto lg:mx-0"
            >
              <Sparkles size={14} className="animate-pulse" />
              <span>{t("heroBadge")}</span>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.52, delay: 0.06 }}
              className="mt-6 text-4xl font-bold leading-[1.06] tracking-tight sm:text-6xl lg:text-[64px]"
            >
              <span className="text-slate-900 dark:text-slate-50">{t("heroTitle").split(" ").slice(0, -2).join(" ")} </span>
              <span className="text-gradient">{t("heroTitle").split(" ").slice(-2).join(" ")}</span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.52, delay: 0.14 }}
              className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-slate-600 dark:text-slate-300 sm:text-lg lg:mx-0"
            >
              {t("heroSub")}
            </motion.p>

            {/* 3D Search Capsule */}
            <motion.form
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.52, delay: 0.22 }}
              className="glass-strong mx-auto mt-8 flex max-w-2xl items-center gap-2 p-2 ring-1 ring-teal-500/15 focus-within:ring-2 focus-within:ring-teal-500/50 dark:ring-emerald-400/10 dark:focus-within:ring-emerald-400/45 lg:mx-0"
              onSubmit={(e) => {
                e.preventDefault();
                nav(`/careers?q=${encodeURIComponent(q.trim())}`);
              }}
            >
              <Search size={19} className="ml-3 shrink-0 text-slate-400" />
              <input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder={t("search")}
                className="w-full bg-transparent px-1 py-2.5 text-sm outline-none sm:text-base"
                aria-label="Search careers"
              />
              <button type="submit" className="btn-primary shrink-0 px-5">
                {t("explore")}
                <ArrowRight size={15} className="hidden sm:inline" />
              </button>
            </motion.form>

            {/* Quick search chips */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.3 }}
              className="mt-4 flex flex-wrap items-center justify-center gap-2 lg:justify-start"
            >
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Trending:</span>
              {QUICK_SEARCHES.map((term) => (
                <Link
                  key={term}
                  to={`/careers?q=${encodeURIComponent(term)}`}
                  className="rounded-full border border-slate-300/80 bg-white/85 px-3 py-1 text-xs font-semibold text-slate-600 transition hover:-translate-y-0.5 hover:border-teal-400 hover:text-teal-600 dark:border-white/10 dark:bg-white/[0.05] dark:text-slate-300 dark:hover:border-emerald-300/45 dark:hover:text-emerald-200"
                >
                  {term}
                </Link>
              ))}
            </motion.div>

            {/* Tactile 3D CTAs */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.36 }}
              className="mt-8 flex flex-wrap items-center justify-center gap-3.5 lg:justify-start"
            >
              <Link to="/ai-advisor" className="btn-primary px-6 py-3 text-sm">
                <Sparkles size={16} />
                {t("askAi")}
              </Link>
              <Link to="/careers" className="btn-jade px-6 py-3 text-sm">
                <BookOpen size={16} />
                {t("exploreCta")}
              </Link>
            </motion.div>
          </div>

          {/* Right Interactive Three.js Solar-Jade 3D Gyroscope */}
          <div className="relative mx-auto h-[350px] w-full max-w-[460px] sm:h-[430px] lg:col-span-5 lg:h-[480px] lg:max-w-none">
            <div aria-hidden className="animate-pulse-glow pointer-events-none absolute inset-10 rounded-full bg-gradient-to-tr from-teal-500/28 via-rose-400/18 to-emerald-400/25 blur-3xl" />

            <Hero3D className="relative z-10 h-full w-full" />

            {FLOAT_CARDS.map(({ icon: Icon, title, sub, tone, pos, anim }, idx) => (
              <motion.div
                key={title}
                initial={{ opacity: 0, scale: 0.85, y: 14 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                transition={{ duration: 0.55, delay: 0.25 + idx * 0.1 }}
                className={`glass-strong pointer-events-none absolute z-20 hidden w-48 p-2.5 sm:block ${pos} ${anim}`}
              >
                <div className="flex items-center gap-2.5">
                  <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border ${tone}`}>
                    <Icon size={16} />
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-xs font-bold">{title}</p>
                    <p className="truncate text-[10px] text-slate-500 dark:text-slate-400">{sub}</p>
                  </div>
                </div>
              </motion.div>
            ))}

            <div className="pointer-events-none absolute bottom-1 left-1/2 z-20 -translate-x-1/2">
              <span className="glass-3d inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 text-[10px] font-bold uppercase tracking-widest text-slate-600 dark:text-slate-300">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-teal-500" />
                Drag to orbit 3D
              </span>
            </div>
          </div>
        </div>

        {/* Live 3D Stats Deck */}
        {statItems.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.44 }}
            className="relative mx-auto mt-14 grid max-w-7xl grid-cols-2 gap-3.5 sm:grid-cols-3 lg:grid-cols-5"
          >
            {statItems.map(({ label, value, icon: Icon, color }) => (
              <SpotlightCard key={label} className="glass flex flex-col items-center p-4 text-center sm:p-5">
                <div className="flex flex-col items-center">
                  <Icon size={20} className={`mb-2 ${color}`} />
                  <div className="font-display text-3xl font-bold tracking-tight sm:text-4xl">
                    <Counter to={value} />
                    <span className="text-gradient">+</span>
                  </div>
                  <div className="mt-1 text-xs font-semibold text-slate-500 dark:text-slate-400">{label}</div>
                </div>
              </SpotlightCard>
            ))}
          </motion.div>
        )}
      </section>

      {/* OFFICIAL AUTHORITIES MARQUEE */}
      <section className="mx-auto max-w-7xl px-4 pb-6">
        <p className="mb-3 text-center text-[11px] font-bold uppercase tracking-[0.2em] text-slate-500 dark:text-slate-400">
          Direct official portals across India
        </p>
        <Marquee items={OFFICIAL_MARQUEE} />
      </section>

      {/* INTERACTIVE CAREER ROADMAP EXPLORER */}
      <section className="mx-auto max-w-7xl px-4 py-14">
        <Reveal>
          <div className="text-center">
            <span className="page-badge mx-auto mb-3"><Layers size={13} /> Interactive Pathway Map</span>
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
              See where each <span className="text-gradient-jade">stage leads</span>
            </h2>
            <p className="mx-auto mt-2 max-w-2xl text-sm text-slate-600 dark:text-slate-400">
              Switch between Class 10 and Class 12 streams to preview real progression paths from school to exams, degrees, and careers.
            </p>
          </div>

          <div className="mt-7 flex flex-wrap justify-center gap-2">
            {ROADMAP_TABS.map((tab) => {
              const active = roadmapTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setRoadmapTab(tab.id)}
                  className={`relative rounded-full px-5 py-2 text-sm font-bold transition ${
                    active ? "text-white" : "glass-3d text-slate-600 hover:text-teal-600 dark:text-slate-300 dark:hover:text-emerald-200"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="roadmapActivePill"
                      transition={{ type: "spring", stiffness: 360, damping: 28 }}
                      className="absolute inset-0 -z-0 rounded-full bg-gradient-to-r from-emerald-500 via-teal-500 to-violet-500"
                      style={{ boxShadow: "0 3px 0 #0f766e, 0 10px 22px -6px rgba(20,184,166,0.48)" }}
                    />
                  )}
                  <span className="relative z-10">{tab.label}</span>
                </button>
              );
            })}
          </div>
        </Reveal>

        <AnimatePresence mode="wait">
          <motion.div
            key={activeRoadmap.id}
            initial={{ opacity: 0, y: 16, scale: 0.99 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.99 }}
            transition={{ duration: 0.28 }}
            className="glass mt-7 p-6 sm:p-8"
          >
            <div className="flex flex-col items-start justify-between gap-3 border-b border-slate-200/80 pb-4 dark:border-white/[0.08] sm:flex-row sm:items-center">
              <p className="max-w-2xl text-sm text-slate-600 dark:text-slate-300">{activeRoadmap.summary}</p>
              <Link to={activeRoadmap.link} className="btn-subtle shrink-0 text-xs">
                Explore {activeRoadmap.label} <ArrowRight size={14} />
              </Link>
            </div>

            <div className="mt-5 grid gap-4 md:grid-cols-2">
              {activeRoadmap.tracks.map((track) => (
                <div key={track.title} className="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4 dark:border-white/[0.08] dark:bg-white/[0.03]">
                  <div className="flex items-center gap-2.5">
                    <span className={`h-2.5 w-2.5 rounded-full bg-gradient-to-r ${track.color}`} />
                    <h3 className="text-sm font-bold">{track.title}</h3>
                  </div>
                  <div className="mt-3 flex flex-wrap items-center gap-1.5 text-xs">
                    {track.path.map((step, i) => (
                      <span key={step} className="inline-flex items-center gap-1.5">
                        <span className="rounded-lg border border-slate-200/90 bg-white px-2.5 py-1 font-semibold text-slate-700 shadow-sm dark:border-white/10 dark:bg-[#0f1724] dark:text-slate-200">
                          {step}
                        </span>
                        {i < track.path.length - 1 && <ArrowRight size={12} className="text-teal-500 dark:text-emerald-400" />}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        </AnimatePresence>
      </section>

      {/* CHOOSE YOUR STAGE BENTO */}
      <section className="mx-auto max-w-7xl px-4 py-12">
        <Reveal>
          <div className="flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-end">
            <div>
              <span className="page-badge mb-3"><Target size={13} /> Pathways</span>
              <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">{t("chooseStage")}</h2>
              <p className="mt-1.5 max-w-xl text-sm text-slate-600 dark:text-slate-400">{t("chooseStageSub")}</p>
            </div>
            <Link to="/careers" className="btn-subtle shrink-0">
              {t("viewAll")} <ArrowRight size={15} />
            </Link>
          </div>
        </Reveal>

        <Stagger className="mt-7 grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-5">
          {STAGES.map((s) => {
            const meta = STAGE_META[s.key] || {};
            const Icon = meta.icon || Compass;
            return (
              <StaggerItem key={s.path}>
                <Link to={s.path} className="block h-full">
                  <SpotlightCard className="glass-hover group flex h-full flex-col justify-between p-4">
                    <div className="flex items-start justify-between gap-2">
                      <span className={`flex h-10 w-10 items-center justify-center rounded-xl border transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-3 ${meta.bg} ${meta.ring} ${meta.color}`}>
                        <Icon size={19} />
                      </span>
                      <ChevronRight size={16} className="text-slate-400 transition group-hover:translate-x-1 group-hover:text-teal-500 dark:group-hover:text-emerald-300" />
                    </div>
                    <div className="mt-4">
                      <h3 className="text-sm font-bold leading-snug">{t(s.key)}</h3>
                      <p className="mt-1 line-clamp-2 text-xs text-slate-500 dark:text-slate-400">{meta.desc}</p>
                    </div>
                  </SpotlightCard>
                </Link>
              </StaggerItem>
            );
          })}
        </Stagger>
      </section>

      {/* RESOURCES QUICK ACCESS */}
      <section className="mx-auto max-w-7xl px-4 py-6">
        <Stagger className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
          {RESOURCES_STRIP.map(({ to, icon: Icon, label, desc, tone }) => (
            <StaggerItem key={to}>
              <SpotlightCard className="glass-hover h-full">
                <Link to={to} className="group flex items-center gap-3.5 p-4">
                  <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border transition-transform group-hover:scale-105 ${tone}`}>
                    <Icon size={20} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-sm font-bold">{label}</div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">{desc}</div>
                  </div>
                  <ArrowRight size={15} className="shrink-0 text-slate-400 transition group-hover:translate-x-1 group-hover:text-teal-500 dark:group-hover:text-emerald-300" />
                </Link>
              </SpotlightCard>
            </StaggerItem>
          ))}
        </Stagger>
      </section>

      {/* FEATURED CAREERS */}
      <section className="mx-auto max-w-7xl px-4 py-12">
        <Reveal>
          <div className="flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-end">
            <div>
              <span className="page-badge mb-3"><Compass size={13} /> Curated Directory</span>
              <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">{t("featuredCareers")}</h2>
              <p className="mt-1.5 max-w-xl text-sm text-slate-600 dark:text-slate-400">{t("featuredCareersSub")}</p>
            </div>
            <Link to="/careers" className="btn-ghost shrink-0">
              {t("viewAll")} <ArrowRight size={15} />
            </Link>
          </div>
        </Reveal>

        <div className="mt-7 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {featured === null
            ? Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-72" />)
            : featured.map((c, idx) => (
                <motion.div
                  key={c.id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: "some" }}
                  transition={{ duration: 0.45, delay: idx * 0.05 }}
                >
                  <CareerCard career={c} />
                </motion.div>
              ))}
        </div>
      </section>

      {/* ENTRANCE EXAMS SNAPSHOT */}
      {exams.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 py-12">
          <Reveal>
            <div className="flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-end">
              <div>
                <span className="page-badge mb-3"><FileText size={13} /> Exam Hub</span>
                <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">Key Entrance Examinations</h2>
                <p className="mt-1.5 max-w-xl text-sm text-slate-600 dark:text-slate-400">
                  Know which exam unlocks engineering, medical, law, design, maritime, and defence seats.
                </p>
              </div>
              <Link to="/exams" className="btn-ghost shrink-0">
                All 16 exams <ArrowRight size={15} />
              </Link>
            </div>
          </Reveal>

          <Stagger className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {exams.map((ex) => (
              <StaggerItem key={ex.id}>
                <SpotlightCard className="glass-hover flex h-full flex-col justify-between p-5">
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <span className="chip-emerald">{ex.level}</span>
                      <GraduationCap size={17} className="shrink-0 text-slate-400" />
                    </div>
                    <h3 className="mt-3 text-base font-bold">{ex.name}</h3>
                    <p className="mt-1 text-xs font-semibold text-teal-600 dark:text-violet-300">{ex.conducting_body}</p>
                    <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-slate-600 dark:text-slate-400">{ex.for_courses}</p>
                  </div>
                  {ex.official_url && (
                    <a
                      href={ex.official_url}
                      target="_blank"
                      rel="noreferrer"
                      className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-slate-700 transition hover:text-teal-600 dark:text-slate-300 dark:hover:text-emerald-300"
                    >
                      Official bulletin <ExternalLink size={12} />
                    </a>
                  )}
                </SpotlightCard>
              </StaggerItem>
            ))}
          </Stagger>
        </section>
      )}

      {/* HOW IT WORKS */}
      <section className="mx-auto max-w-7xl px-4 py-12">
        <Reveal>
          <div className="text-center">
            <span className="page-badge mx-auto mb-3"><CheckCircle2 size={13} /> Simple 3-Step Flow</span>
            <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">{t("howItWorks")}</h2>
          </div>
        </Reveal>

        <Stagger className="mt-8 grid gap-5 md:grid-cols-3">
          {STEPS.map(({ num, icon: Icon, title, desc, color }) => (
            <StaggerItem key={num}>
              <SpotlightCard className="glass h-full p-6">
                <span className="font-display absolute right-5 top-3 text-5xl font-bold text-slate-900/[0.05] dark:text-white/[0.06]">
                  {num}
                </span>
                <div
                  className={`flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br text-white ${color}`}
                  style={{ boxShadow: "0 4px 0 rgba(0,0,0,0.22), 0 12px 24px -8px rgba(0,0,0,0.35)" }}
                >
                  <Icon size={22} />
                </div>
                <h3 className="mt-4 text-lg font-bold">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">{desc}</p>
              </SpotlightCard>
            </StaggerItem>
          ))}
        </Stagger>
      </section>

      {/* INDIAN NAVY VS MERCHANT NAVY COMPARISON TABLE */}
      <section className="mx-auto max-w-7xl px-4 py-10">
        <Reveal>
          <div className="glass overflow-hidden border-l-4 border-l-teal-500">
            <div className="flex flex-col gap-4 border-b border-slate-200/80 p-6 dark:border-white/[0.08] sm:flex-row sm:items-center sm:justify-between">
              <div>
                <span className="chip-amber mb-2">Important Student Distinction</span>
                <h2 className="text-2xl font-bold">Indian Navy vs. Merchant Navy</h2>
                <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">A side-by-side comparison so you never confuse military defence with commercial shipping.</p>
              </div>
              <div className="flex flex-wrap gap-2">
                <Link to="/defence" className="btn-ghost !py-2 text-xs">
                  <Shield size={14} className="text-teal-500" /> Defence Paths
                </Link>
                <Link to="/merchant-navy" className="btn-subtle !py-2 text-xs">
                  <Ship size={14} className="text-emerald-500" /> Merchant Navy
                </Link>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-100/70 text-xs uppercase tracking-wider text-slate-500 dark:bg-white/[0.03] dark:text-slate-400">
                  <tr>
                    <th className="px-6 py-3">Feature</th>
                    <th className="px-6 py-3 text-teal-600 dark:text-violet-300">
                      <span className="inline-flex items-center gap-1.5"><Shield size={14} /> Indian Navy (Military)</span>
                    </th>
                    <th className="px-6 py-3 text-emerald-700 dark:text-emerald-300">
                      <span className="inline-flex items-center gap-1.5"><Ship size={14} /> Merchant Navy (Commercial)</span>
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200/60 dark:divide-white/[0.06]">
                  {NAVY_COMPARE.map((row) => (
                    <tr key={row.aspect} className="transition hover:bg-teal-500/[0.04] dark:hover:bg-white/[0.02]">
                      <th className="px-6 py-3.5 font-semibold text-slate-700 dark:text-slate-200">{row.aspect}</th>
                      <td className="px-6 py-3.5 text-slate-600 dark:text-slate-300">{row.indianNavy}</td>
                      <td className="px-6 py-3.5 text-slate-600 dark:text-slate-300">{row.merchantNavy}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </Reveal>
      </section>

      {/* FAQ ACCORDION */}
      <section className="mx-auto max-w-4xl px-4 py-12">
        <Reveal>
          <div className="text-center">
            <span className="page-badge mx-auto mb-3"><HelpCircle size={13} /> Common Questions</span>
            <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">Frequently Asked Questions</h2>
          </div>
        </Reveal>

        <div className="mt-7 space-y-3">
          {FAQS.map((item, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div
                key={item.q}
                className={`glass overflow-hidden transition-colors ${
                  isOpen ? "border-teal-400/55 dark:border-violet-300/40" : ""
                }`}
              >
                <button
                  onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                  aria-expanded={isOpen}
                  className="flex w-full items-center justify-between gap-4 p-5 text-left"
                >
                  <span className="text-sm font-bold sm:text-base">{item.q}</span>
                  <ChevronDown
                    size={18}
                    className={`shrink-0 text-slate-400 transition-transform duration-200 ${isOpen ? "rotate-180 text-teal-500 dark:text-violet-300" : ""}`}
                  />
                </button>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.22 }}
                      className="overflow-hidden border-t border-slate-200/70 dark:border-white/[0.07]"
                    >
                      <p className="bg-slate-50/60 p-5 text-sm leading-relaxed text-slate-600 dark:bg-white/[0.02] dark:text-slate-300">
                        {item.a}
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </section>

      {/* AI ADVISOR SPOTLIGHT CTA */}
      <section className="mx-auto max-w-7xl px-4 pb-8 pt-10">
        <Reveal>
          <div className="relative overflow-hidden rounded-[28px] bg-gradient-to-br from-[#0c1a24] via-[#0d1424] to-[#1d1230] p-8 text-white shadow-2xl ring-1 ring-violet-300/20 sm:p-12">
            <div aria-hidden className="animate-pulse-glow pointer-events-none absolute -right-16 -top-16 h-72 w-72 rounded-full bg-teal-500/35 blur-3xl" />
            <div aria-hidden className="animate-float-slow pointer-events-none absolute -bottom-20 left-10 h-64 w-64 rounded-full bg-emerald-400/25 blur-3xl" />
            <div className="relative grid items-center gap-8 lg:grid-cols-5">
              <div className="lg:col-span-3">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-violet-300/30 bg-violet-400/15 px-3 py-1 text-xs font-bold text-violet-200 backdrop-blur">
                  <Sparkles size={13} /> Free AI Career Matching
                </span>
                <h2 className="mt-4 text-3xl font-bold leading-tight sm:text-4xl">
                  Not sure which stream or degree fits <span className="text-gradient">your future?</span>
                </h2>
                <p className="mt-3 max-w-xl text-sm text-slate-200/90 sm:text-base">
                  Share your class, favourite subjects, hobbies, and strengths. Get instant career matches, entrance exams, and a step-by-step short &amp; long-term roadmap.
                </p>
                <div className="mt-6 flex flex-wrap gap-3">
                  <Link to="/ai-advisor" className="btn-primary px-6 py-3">
                    <Sparkles size={16} /> Launch AI Advisor
                  </Link>
                  <Link to="/register" className="btn-jade px-6 py-3">
                    Create free account
                  </Link>
                </div>
              </div>

              <div className="hidden space-y-3 lg:col-span-2 lg:block">
                {[
                  ["Commercial Pilot (CPL)", "94% match", "Physics • Maths • Aviation"],
                  ["Computer Science & AI", "90% match", "Coding • Logic • JEE / CUET"],
                  ["NDA (Armed Forces)", "86% match", "Discipline • Leadership • UPSC"],
                ].map(([title, badge, sub]) => (
                  <div key={title} className="rounded-2xl border border-white/15 bg-white/[0.07] p-4 backdrop-blur-md transition hover:-translate-y-0.5 hover:border-violet-300/40 hover:bg-white/[0.11]">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold">{title}</span>
                      <span className="rounded-full bg-emerald-400/20 px-2.5 py-0.5 text-[11px] font-bold text-emerald-200">{badge}</span>
                    </div>
                    <p className="mt-1 text-xs text-slate-300">{sub}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </Reveal>
      </section>
    </div>
  );
}
