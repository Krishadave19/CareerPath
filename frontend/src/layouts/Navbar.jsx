import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { AnimatePresence, motion } from "framer-motion";
import { Menu, X, Sun, Moon, ChevronDown, Compass, Sparkles, Globe, LayoutDashboard, ShieldCheck } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { STAGES } from "../routes/config";
import { STAGE_META } from "../utils/categoryMeta";

export default function Navbar() {
  const { t, i18n } = useTranslation();
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const [menu, setMenu] = useState(false);
  const menuRef = useRef(null);
  const nav = useNavigate();

  useEffect(() => {
    const onDocClick = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) setMenu(false);
    };
    const onKey = (e) => {
      if (e.key === "Escape") {
        setMenu(false);
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", onDocClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDocClick);
      document.removeEventListener("keydown", onKey);
    };
  }, []);

  const theme = () => {
    const dark = document.documentElement.classList.toggle("dark");
    localStorage.setItem("theme", dark ? "dark" : "light");
  };

  const lang = (e) => {
    i18n.changeLanguage(e.target.value);
    localStorage.setItem("lang", e.target.value);
  };

  const cls = ({ isActive }) =>
    `rounded-xl px-2.5 py-1.5 text-sm font-semibold whitespace-nowrap transition-all ${
      isActive
        ? "bg-teal-500/15 text-teal-600 dark:bg-emerald-400/15 dark:text-emerald-200"
        : "text-slate-600 hover:bg-slate-200/60 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-white/[0.06] dark:hover:text-white"
    }`;

  const close = () => {
    setOpen(false);
    setMenu(false);
  };

  const links = (
    <>
      <NavLink to="/careers" className={cls} onClick={close}>{t("careers")}</NavLink>
      <NavLink to="/government-jobs" className={cls} onClick={close}>{t("govJobs")}</NavLink>
      <NavLink to="/exams" className={cls} onClick={close}>{t("exams")}</NavLink>
      <NavLink to="/colleges" className={cls} onClick={close}>{t("colleges")}</NavLink>
      <NavLink to="/scholarships" className={cls} onClick={close}>{t("scholarships")}</NavLink>
      <NavLink
        to="/ai-advisor"
        onClick={close}
        className={({ isActive }) =>
          `inline-flex items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-sm font-bold whitespace-nowrap transition-all ${
            isActive
              ? "bg-gradient-to-r from-teal-500/20 to-emerald-500/20 text-teal-600 dark:text-violet-200"
              : "text-teal-600 hover:bg-teal-500/10 dark:text-violet-300 dark:hover:bg-violet-400/10"
          }`
        }
      >
        <Sparkles size={14} />
        {t("advisor")}
      </NavLink>
    </>
  );

  return (
    <header className="sticky top-0 z-40 px-3 pt-3 sm:px-4">
      <div className="glass-strong mx-auto flex max-w-7xl items-center gap-2 rounded-2xl px-3.5 py-2.5 sm:px-4">
        <Link to="/" onClick={close} className="mr-1 flex shrink-0 items-center gap-2.5">
          <span
            className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 via-teal-500 to-violet-600 text-white"
            style={{ boxShadow: "0 3px 0 #0f766e, 0 8px 18px -6px rgba(20,184,166,0.5)" }}
          >
            <Compass size={20} />
          </span>
          <span className="flex flex-col leading-none">
            <span className="font-display text-lg font-bold tracking-tight">
              Career<span className="text-gradient">Path</span>
            </span>
            <span className="text-[10px] font-semibold uppercase tracking-widest text-emerald-600 dark:text-emerald-300/80">
              India 3D
            </span>
          </span>
        </Link>

        <nav className="hidden flex-1 items-center gap-0.5 lg:flex" aria-label="Primary navigation">
          <div className="relative" ref={menuRef}>
            <button
              className={`flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-sm font-semibold transition ${
                menu
                  ? "bg-teal-500/15 text-teal-600 dark:bg-emerald-400/15 dark:text-emerald-200"
                  : "text-slate-600 hover:bg-slate-200/60 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-white/[0.06] dark:hover:text-white"
              }`}
              onClick={() => setMenu((m) => !m)}
              aria-expanded={menu}
            >
              {t("explore")}
              <ChevronDown size={14} className={`transition-transform duration-200 ${menu ? "rotate-180" : ""}`} />
            </button>

            <AnimatePresence>
              {menu && (
                <motion.div
                  initial={{ opacity: 0, y: 10, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 6, scale: 0.97 }}
                  transition={{ duration: 0.18 }}
                  className="glass-strong absolute left-0 top-12 grid w-[520px] grid-cols-2 gap-1.5 p-3"
                >
                  {STAGES.map((s) => {
                    const meta = STAGE_META[s.key] || {};
                    const Icon = meta.icon || Compass;
                    return (
                      <Link
                        key={s.path}
                        to={s.path}
                        onClick={close}
                        className="flex items-start gap-3 rounded-xl p-2.5 transition hover:bg-teal-500/[0.08] dark:hover:bg-white/[0.06]"
                      >
                        <span className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border ${meta.bg} ${meta.ring} ${meta.color}`}>
                          <Icon size={15} />
                        </span>
                        <span className="min-w-0">
                          <span className="block truncate text-sm font-bold">{t(s.key)}</span>
                          <span className="block truncate text-[11px] text-slate-500 dark:text-slate-400">{meta.desc}</span>
                        </span>
                      </Link>
                    );
                  })}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
          {links}
        </nav>

        <div className="ml-auto flex shrink-0 items-center gap-2">
          <div className="relative flex items-center">
            <Globe size={14} className="pointer-events-none absolute left-2.5 text-slate-400" />
            <select
              value={i18n.language}
              onChange={lang}
              className="input !w-auto !py-1.5 !pl-8 !pr-2 text-xs font-semibold"
              aria-label="Language"
            >
              <option value="en">EN</option>
              <option value="hi">हिन्दी</option>
              <option value="gu">ગુજરાતી</option>
            </select>
          </div>

          <button
            onClick={theme}
            className="btn-ghost !h-9 !w-9 !p-0"
            aria-label="Toggle theme"
            title="Toggle dark/ivory theme"
          >
            <Sun size={16} className="hidden text-violet-300 dark:block" />
            <Moon size={16} className="text-slate-700 dark:hidden" />
          </button>

          <div className="hidden items-center gap-2 lg:flex">
            {user ? (
              <>
                <Link to={user.role === "admin" ? "/admin" : "/dashboard"} className="btn-ghost !py-1.5">
                  {user.role === "admin" ? <ShieldCheck size={15} /> : <LayoutDashboard size={15} />}
                  <span className="max-w-[100px] truncate">
                    {user.role === "admin" ? "Admin" : user.name?.split(" ")[0] || t("dashboard")}
                  </span>
                </Link>
                <button
                  className="btn-primary !py-1.5"
                  onClick={() => {
                    logout();
                    nav("/");
                  }}
                >
                  {t("logout")}
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="btn-ghost !py-1.5">{t("login")}</Link>
                <Link to="/register" className="btn-primary !py-1.5">{t("register")}</Link>
              </>
            )}
          </div>

          <button
            className="btn-ghost !h-9 !w-9 !p-0 lg:hidden"
            onClick={() => setOpen((o) => !o)}
            aria-label="Toggle menu"
          >
            {open ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            transition={{ duration: 0.2 }}
            className="glass-strong mx-auto mt-2 max-w-7xl overflow-hidden rounded-2xl p-4 lg:hidden"
          >
            <div className="space-y-4">
              <div>
                <p className="label px-1">Explore by stage</p>
                <div className="grid grid-cols-2 gap-1.5">
                  {STAGES.map((s) => {
                    const meta = STAGE_META[s.key] || {};
                    const Icon = meta.icon || Compass;
                    return (
                      <Link
                        key={s.path}
                        to={s.path}
                        onClick={close}
                        className="flex items-center gap-2 rounded-xl border border-slate-200/80 bg-slate-50/70 px-2.5 py-2 text-xs font-semibold dark:border-white/10 dark:bg-white/[0.04]"
                      >
                        <Icon size={14} className={meta.color} />
                        <span className="truncate">{t(s.key)}</span>
                      </Link>
                    );
                  })}
                </div>
              </div>
              <div className="flex flex-col gap-0.5">{links}</div>
              <div className="flex gap-2 border-t border-slate-200/80 pt-3 dark:border-white/[0.08]">
                {user ? (
                  <>
                    <Link to={user.role === "admin" ? "/admin" : "/dashboard"} onClick={close} className="btn-ghost flex-1">
                      {user.role === "admin" ? "Admin" : t("dashboard")}
                    </Link>
                    <button
                      className="btn-primary flex-1"
                      onClick={() => {
                        logout();
                        close();
                        nav("/");
                      }}
                    >
                      {t("logout")}
                    </button>
                  </>
                ) : (
                  <>
                    <Link to="/login" onClick={close} className="btn-ghost flex-1">{t("login")}</Link>
                    <Link to="/register" onClick={close} className="btn-primary flex-1">{t("register")}</Link>
                  </>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
