import { useRef, useState } from "react";
import { motion, useScroll, useSpring } from "framer-motion";

export function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 220, damping: 30, restDelta: 0.001 });
  return (
    <motion.div
      aria-hidden
      style={{ scaleX }}
      className="pointer-events-none fixed inset-x-0 top-0 z-50 h-[3px] origin-left bg-gradient-to-r from-emerald-400 via-teal-400 to-violet-500"
    />
  );
}

export function AuroraBackdrop() {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      <div className="animate-aurora absolute -left-32 -top-32 h-[520px] w-[520px] rounded-full bg-teal-500/[0.15] blur-[110px] dark:bg-teal-500/[0.12]" />
      <div className="animate-aurora absolute -right-32 top-1/4 h-[500px] w-[500px] rounded-full bg-violet-500/[0.14] blur-[110px] [animation-delay:-6s] dark:bg-violet-500/[0.13]" />
      <div className="animate-aurora absolute bottom-0 left-1/3 h-[440px] w-[440px] rounded-full bg-fuchsia-400/[0.1] blur-[120px] [animation-delay:-11s] dark:bg-fuchsia-500/[0.08]" />
    </div>
  );
}

export function Reveal({ children, delay = 0, y = 26, className = "" }) {
  return (
    <motion.div
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: "some" }}
      transition={{ duration: 0.55, delay, ease: [0.22, 1, 0.36, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function Stagger({ children, className = "", stagger = 0.06 }) {
  return (
    <motion.div
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, amount: "some" }}
      variants={{
        hidden: {},
        show: { transition: { staggerChildren: stagger } },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function StaggerItem({ children, className = "" }) {
  return (
    <motion.div
      variants={{
        hidden: { opacity: 0, y: 22, scale: 0.96 },
        show: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.48, ease: [0.22, 1, 0.36, 1] } },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/**
 * 3D perspective tilt card with warm Saffron-Jade cursor spotlight & specular glare sweep.
 */
export function SpotlightCard({ children, className = "", tiltStrength = 7 }) {
  const ref = useRef(null);
  const [state, setState] = useState({ rx: 0, ry: 0, gx: 50, gy: 50, px: 0, py: 0, active: false });

  const handleMove = (e) => {
    const rect = ref.current?.getBoundingClientRect();
    if (!rect) return;
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const nx = x / rect.width;
    const ny = y / rect.height;
    setState({
      rx: (0.5 - ny) * tiltStrength * 2,
      ry: (nx - 0.5) * tiltStrength * 2,
      gx: nx * 100,
      gy: ny * 100,
      px: x,
      py: y,
      active: true,
    });
  };

  const handleLeave = () => {
    setState((s) => ({ ...s, rx: 0, ry: 0, active: false }));
  };

  return (
    <div className="perspective-1200 h-full">
      <div
        ref={ref}
        onMouseMove={handleMove}
        onMouseLeave={handleLeave}
        style={{
          transform: state.active
            ? `rotateX(${state.rx.toFixed(2)}deg) rotateY(${state.ry.toFixed(2)}deg) translateZ(8px)`
            : "rotateX(0deg) rotateY(0deg) translateZ(0px)",
          transition: state.active
            ? "transform 0.08s ease-out, box-shadow 0.25s ease"
            : "transform 0.5s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.35s ease",
          transformStyle: "preserve-3d",
        }}
        className={`relative overflow-hidden will-change-transform ${className}`}
      >
        {/* Teal + Violet radial spotlight */}
        <div
          aria-hidden
          className="pointer-events-none absolute -inset-px rounded-[inherit] transition-opacity duration-300"
          style={{
            opacity: state.active ? 1 : 0,
            background: `radial-gradient(330px circle at ${state.px}px ${state.py}px, rgba(20, 184, 166, 0.16), rgba(139, 92, 246, 0.12) 44%, transparent 74%)`,
          }}
        />
        {/* Specular glass glare */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 rounded-[inherit] transition-opacity duration-300"
          style={{
            opacity: state.active ? 1 : 0,
            background: `radial-gradient(240px circle at ${state.gx}% ${state.gy}%, rgba(255, 247, 237, 0.18), transparent 62%)`,
          }}
        />
        <div className="relative z-10 h-full" style={{ transform: "translateZ(12px)" }}>
          {children}
        </div>
      </div>
    </div>
  );
}

export function Marquee({ items, speedClass = "animate-marquee" }) {
  const doubled = [...items, ...items];
  return (
    <div className="group relative overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_10%,black_90%,transparent)]">
      <div className={`flex w-max gap-3 py-1.5 group-hover:[animation-play-state:paused] ${speedClass}`}>
        {doubled.map((item, idx) => (
          <a
            key={`${item.name}-${idx}`}
            href={item.url}
            target="_blank"
            rel="noreferrer"
            className="glass-3d inline-flex shrink-0 items-center gap-2 rounded-full px-4 py-2 text-xs font-bold text-slate-700 transition hover:-translate-y-0.5 hover:border-teal-400/60 hover:text-teal-700 dark:text-slate-200 dark:hover:border-violet-300/45 dark:hover:text-violet-200"
          >
            <span className="h-2 w-2 rounded-full bg-gradient-to-br from-emerald-400 to-violet-500" />
            <span>{item.name}</span>
            <span className="text-[10px] font-medium text-slate-400">{item.tag}</span>
          </a>
        ))}
      </div>
    </div>
  );
}
