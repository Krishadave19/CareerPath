import {
  Cpu, Stethoscope, FlaskConical, TrendingUp, BookOpen, Palette,
  Scale, Plane, Ship, Shield, Wrench, Hammer, Award, GraduationCap,
  Compass, Briefcase, Building2, FileText, Sparkles,
} from "lucide-react";

const DEFAULT_META = {
  icon: Compass,
  color: "text-teal-600 dark:text-violet-300",
  bg: "bg-teal-500/10 dark:bg-violet-400/10",
  ring: "border-teal-500/25 dark:border-violet-300/25",
  gradient: "from-emerald-500 via-teal-500 to-violet-500",
};

export const CATEGORY_META = {
  "engineering-technology": {
    icon: Cpu,
    color: "text-emerald-700 dark:text-emerald-300",
    bg: "bg-emerald-500/10",
    ring: "border-emerald-500/25",
    gradient: "from-emerald-500 to-teal-400",
  },
  "medical-health": {
    icon: Stethoscope,
    color: "text-rose-600 dark:text-rose-300",
    bg: "bg-rose-500/10",
    ring: "border-rose-500/25",
    gradient: "from-rose-500 to-teal-400",
  },
  "science-research": {
    icon: FlaskConical,
    color: "text-teal-700 dark:text-teal-300",
    bg: "bg-teal-500/10",
    ring: "border-teal-500/25",
    gradient: "from-teal-500 to-emerald-400",
  },
  "commerce-finance": {
    icon: TrendingUp,
    color: "text-violet-700 dark:text-violet-300",
    bg: "bg-violet-500/15",
    ring: "border-violet-500/30",
    gradient: "from-violet-500 to-teal-500",
  },
  "arts-humanities": {
    icon: BookOpen,
    color: "text-teal-700 dark:text-teal-300",
    bg: "bg-teal-500/10",
    ring: "border-teal-500/25",
    gradient: "from-teal-500 to-rose-500",
  },
  "design-creative": {
    icon: Palette,
    color: "text-pink-600 dark:text-pink-300",
    bg: "bg-pink-500/10",
    ring: "border-pink-500/25",
    gradient: "from-pink-500 to-violet-400",
  },
  "law-civil-services": {
    icon: Scale,
    color: "text-fuchsia-700 dark:text-fuchsia-300",
    bg: "bg-fuchsia-500/15",
    ring: "border-fuchsia-500/30",
    gradient: "from-fuchsia-500 to-teal-500",
  },
  aviation: {
    icon: Plane,
    color: "text-violet-600 dark:text-violet-200",
    bg: "bg-violet-500/10",
    ring: "border-violet-500/25",
    gradient: "from-teal-400 to-fuchsia-400",
  },
  "merchant-navy": {
    icon: Ship,
    color: "text-teal-700 dark:text-teal-200",
    bg: "bg-teal-500/15",
    ring: "border-teal-500/30",
    gradient: "from-teal-500 to-lime-400",
  },
  defence: {
    icon: Shield,
    color: "text-teal-700 dark:text-teal-300",
    bg: "bg-teal-500/15",
    ring: "border-teal-500/30",
    gradient: "from-teal-600 to-violet-400",
  },
  "diploma-polytechnic": {
    icon: Wrench,
    color: "text-emerald-700 dark:text-emerald-200",
    bg: "bg-emerald-500/10",
    ring: "border-emerald-500/25",
    gradient: "from-emerald-500 to-lime-400",
  },
  "iti-vocational": {
    icon: Hammer,
    color: "text-lime-700 dark:text-lime-300",
    bg: "bg-lime-500/15",
    ring: "border-lime-500/30",
    gradient: "from-lime-500 to-emerald-500",
  },
  "skill-development": {
    icon: Award,
    color: "text-rose-600 dark:text-rose-200",
    bg: "bg-rose-500/10",
    ring: "border-rose-500/25",
    gradient: "from-rose-500 to-violet-400",
  },
};

export const STAGE_META = {
  after10: { ...CATEGORY_META["skill-development"], icon: GraduationCap, desc: "Streams, Diploma, ITI & vocational starts" },
  after12: { ...CATEGORY_META["engineering-technology"], icon: Compass, desc: "Degrees, professional & competitive tracks" },
  science: { ...CATEGORY_META["science-research"], icon: FlaskConical, desc: "Engineering, MBBS, Aviation & pure science" },
  commerce: { ...CATEGORY_META["commerce-finance"], icon: TrendingUp, desc: "CA, CS, B.Com, BBA, banking & finance" },
  arts: { ...CATEGORY_META["arts-humanities"], icon: BookOpen, desc: "Law, civil services, design & journalism" },
  diploma: { ...CATEGORY_META["diploma-polytechnic"], desc: "3-year hands-on polytechnic branches" },
  iti: { ...CATEGORY_META["iti-vocational"], desc: "Trade skills & rapid apprenticeships" },
  defence: { ...CATEGORY_META.defence, desc: "Army, Navy, Air Force & NDA entries" },
  aviation: { ...CATEGORY_META.aviation, desc: "CPL Pilot, AME & airport management" },
  merchantNavy: { ...CATEGORY_META["merchant-navy"], desc: "Commercial shipping deck & engine roles" },
};

export const RESOURCE_META = {
  govJobs: { icon: Briefcase, subtitle: "Explore Defence, Civil Services & central/state recruitment paths with verified official portals." },
  exams: { icon: FileText, subtitle: "National & state entrance examinations, eligibility guidelines, and official conducting bodies." },
  colleges: { icon: Building2, subtitle: "Discover reputed institutions across India by state, city, type, and approved programmes." },
  scholarships: { icon: Award, subtitle: "Government and merit scholarships to help fund school, diploma, and college education." },
  advisor: { icon: Sparkles, subtitle: "Personalized career suggestions matched to your subjects, skills, interests, and goals." },
};

export function getCategoryMeta(slug) {
  return CATEGORY_META[slug] || DEFAULT_META;
}

export function formatLevel(level) {
  if (level === "after_10th") return "After 10th";
  if (level === "after_12th") return "After 12th";
  return level || "All levels";
}

export function formatStream(stream) {
  if (!stream || stream === "any") return "Any stream";
  return stream.charAt(0).toUpperCase() + stream.slice(1);
}
