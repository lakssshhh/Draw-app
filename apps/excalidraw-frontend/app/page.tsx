"use client";

import { useState, useEffect } from "react";
import { useTheme } from "next-themes";
import {
  Pencil,
  MousePointer2,
  Shapes,
  Share2,
  Zap,
  Lock,
  Users,
  ArrowRight,
  Menu,
  X,
  ChevronRight,
  Star,
  Download,
  Moon,
  Sun,
  LucideIcon,
} from "lucide-react";
import {
  motion,
  AnimatePresence,
  useScroll,
  useTransform,
  useInView,
} from "framer-motion";
import { useRef } from "react";

const NAV_LINKS = ["Features", "How It Works", "Testimonials", "Pricing"];

const FEATURES = [
  {
    icon: Pencil,
    title: "Hand-drawn Feel",
    desc: "Every line feels natural and human. No sterile, corporate diagrams — just ideas flowing freely onto the canvas.",
  },
  {
    icon: Shapes,
    title: "Rich Shape Library",
    desc: "Rectangles, ellipses, arrows, lines, text — everything you need, with a sketchy aesthetic that sparks creativity.",
  },
  {
    icon: Users,
    title: "Real-time Collaboration",
    desc: "Invite your team and watch cursors dance across the canvas together. No refresh, no lag.",
  },
  {
    icon: Share2,
    title: "One-click Sharing",
    desc: "Generate a shareable link instantly. Anyone with the link can view or co-edit — no account required.",
  },
  {
    icon: Zap,
    title: "Blazing Fast",
    desc: "Built on a high-performance canvas engine. Handles thousands of elements without breaking a sweat.",
  },
  {
    icon: Lock,
    title: "Private & Secure",
    desc: "End-to-end encrypted sessions. Your whiteboard stays yours — we never read your diagrams.",
  },
];

const STEPS = [
  {
    num: "01",
    title: "Open the canvas",
    desc: "No sign-up needed. Hit the button and you're drawing in under a second.",
  },
  {
    num: "02",
    title: "Sketch your ideas",
    desc: "Pick a tool, start drawing. Use keyboard shortcuts to move at the speed of thought.",
  },
  {
    num: "03",
    title: "Share & collaborate",
    desc: "Copy a link and send it. Collaborators join instantly — no downloads, no plugins.",
  },
];

const TESTIMONIALS = [
  {
    name: "Aisha Patel",
    role: "Engineering Manager, Vercel",
    avatar: "AP",
    color: "bg-sky-500",
    stars: 5,
    quote:
      "We replaced three different diagram tools with this. The hand-drawn style keeps retros feeling casual and productive at the same time.",
  },
  {
    name: "Marcus Chen",
    role: "Product Designer, Linear",
    avatar: "MC",
    color: "bg-emerald-500",
    stars: 5,
    quote:
      "I use it for every design exploration. The rough aesthetic somehow removes the pressure to be perfect — ideas just flow.",
  },
  {
    name: "Sofia Rivera",
    role: "Staff Engineer, Stripe",
    avatar: "SR",
    color: "bg-amber-500",
    stars: 5,
    quote:
      "Real-time collaboration is buttery smooth. I've whiteboarded with teammates across three continents without a hiccup.",
  },
];

const PLANS = [
  {
    name: "Free",
    price: "$0",
    period: "forever",
    desc: "Perfect for individuals and quick sketches.",
    cta: "Start Drawing",
    ctaVariant: "outline",
    features: [
      "Unlimited personal canvases",
      "Export to PNG & SVG",
      "5 live collaboration sessions",
      "Community support",
    ],
  },
  {
    name: "Pro",
    price: "$9",
    period: "per month",
    desc: "For power users who need more room to think.",
    cta: "Get Pro",
    ctaVariant: "solid",
    highlight: true,
    features: [
      "Everything in Free",
      "Unlimited collaboration",
      "Password-protected links",
      "Version history (30 days)",
      "Priority support",
    ],
  },
  {
    name: "Team",
    price: "$29",
    period: "per month",
    desc: "Shared workspace for growing teams.",
    cta: "Contact Sales",
    ctaVariant: "outline",
    features: [
      "Everything in Pro",
      "Shared team library",
      "Admin controls & audit log",
      "SSO / SAML",
      "Dedicated onboarding",
    ],
  },
];

function CanvasPreview() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, delay: 0.2 }}
      viewport={{ once: true }}
      className="relative w-full max-w-3xl mx-auto rounded-2xl border border-stone-200 dark:border-stone-700 bg-white dark:bg-stone-900 shadow-2xl overflow-hidden select-none"
    >
      <div className="flex items-center gap-1 px-4 py-2 border-b border-stone-100 dark:border-stone-800 bg-stone-50 dark:bg-stone-800">
        {["bg-red-400", "bg-amber-400", "bg-green-400"].map((c) => (
          <span key={c} className={`w-3 h-3 rounded-full ${c}`} />
        ))}
        <span className="ml-3 text-xs text-stone-400 dark:text-stone-500 font-medium tracking-wide">
          sketchpad.app — untitled
        </span>
      </div>

      <div className="relative h-72 bg-[#f8f7f4] dark:bg-stone-800 overflow-hidden">
        <svg
          className="absolute inset-0 w-full h-full opacity-30 dark:opacity-10"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <pattern
              id="dots"
              x="0"
              y="0"
              width="24"
              height="24"
              patternUnits="userSpaceOnUse"
            >
              <circle cx="1" cy="1" r="1" fill="#a8a29e" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#dots)" />
        </svg>

        <svg
          className="absolute inset-0 w-full h-full"
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 760 288"
          preserveAspectRatio="xMidYMid meet"
        >
          <rect
            x="60"
            y="60"
            width="160"
            height="90"
            rx="4"
            fill="none"
            stroke="#1c1917"
            strokeWidth="2.5"
            strokeDasharray="2 1"
            style={{ filter: "url(#rough)" }}
            className="dark:stroke-stone-400"
          />
          <text
            x="140"
            y="111"
            textAnchor="middle"
            fontFamily="'Caveat', cursive"
            fontSize="15"
            fill="#1c1917"
            className="dark:fill-stone-300"
          >
            User Auth
          </text>

          <line
            x1="222"
            y1="105"
            x2="298"
            y2="105"
            stroke="#1c1917"
            strokeWidth="2"
            className="dark:stroke-stone-400"
          />
          <polygon points="298,99 310,105 298,111" fill="#1c1917" className="dark:fill-stone-400" />

          <ellipse
            cx="380"
            cy="105"
            rx="72"
            ry="45"
            fill="rgba(251,191,36,0.2)"
            stroke="#d97706"
            strokeWidth="2.5"
            className="dark:stroke-amber-600"
          />
          <text
            x="380"
            y="111"
            textAnchor="middle"
            fontFamily="'Caveat', cursive"
            fontSize="15"
            fill="#92400e"
            className="dark:fill-amber-300"
          >
            API Gateway
          </text>

          <line
            x1="454"
            y1="105"
            x2="528"
            y2="105"
            stroke="#1c1917"
            strokeWidth="2"
            className="dark:stroke-stone-400"
          />
          <polygon points="528,99 540,105 528,111" fill="#1c1917" className="dark:fill-stone-400" />

          <rect
            x="542"
            y="60"
            width="160"
            height="90"
            rx="4"
            fill="rgba(16,185,129,0.1)"
            stroke="#059669"
            strokeWidth="2.5"
            className="dark:stroke-emerald-600"
          />
          <text
            x="622"
            y="111"
            textAnchor="middle"
            fontFamily="'Caveat', cursive"
            fontSize="15"
            fill="#064e3b"
            className="dark:fill-emerald-300"
          >
            Database
          </text>

          <text
            x="200"
            y="195"
            fontFamily="'Caveat', cursive"
            fontSize="13"
            fill="#78716c"
            className="dark:fill-stone-500"
            transform="rotate(-3, 200, 195)"
          >
            JWT tokens
          </text>
          <line
            x1="240"
            y1="185"
            x2="255"
            y2="120"
            stroke="#a8a29e"
            strokeWidth="1.5"
            strokeDasharray="4 2"
            className="dark:stroke-stone-600"
          />
        </svg>

        <motion.div
          initial={{ scale: 0 }}
          whileInView={{ scale: 1 }}
          transition={{ delay: 0.4, type: "spring" }}
          viewport={{ once: true }}
          className="absolute bottom-6 right-6 flex items-center gap-2 bg-white dark:bg-stone-800 rounded-full px-3 py-1.5 shadow-md border border-stone-100 dark:border-stone-700 text-xs font-medium text-stone-600 dark:text-stone-400"
        >
          <motion.span
            className="w-2 h-2 rounded-full bg-emerald-400"
            animate={{ scale: [1, 1.2, 1] }}
            transition={{ duration: 2, repeat: Infinity }}
          />
          2 collaborators
        </motion.div>
      </div>
    </motion.div>
  );
}

function AnimatedFeatureCard({
  icon: Icon,
  title,
  desc,
  index,
}: {
  icon: LucideIcon;
  title: string;
  desc: string;
  index: number;
}) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-50px" });

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 20 }}
      animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
      transition={{ duration: 0.5, delay: index * 0.1 }}
      whileHover={{ y: -5 }}
      className="group p-6 rounded-2xl border border-stone-100 dark:border-stone-800 bg-stone-50 dark:bg-stone-800 hover:bg-white dark:hover:bg-stone-700 hover:border-stone-200 dark:hover:border-stone-700 hover:shadow-md transition-all duration-200"
    >
      <motion.div
        whileHover={{ scale: 1.1, rotate: 5 }}
        className="w-10 h-10 rounded-xl bg-stone-900 dark:bg-amber-500 flex items-center justify-center mb-4"
      >
        <Icon className="w-5 h-5 text-white dark:text-stone-900" />
      </motion.div>
      <h3 className="font-semibold text-stone-900 dark:text-white mb-2">
        {title}
      </h3>
      <p className="text-sm text-stone-500 dark:text-stone-400 leading-relaxed">
        {desc}
      </p>
    </motion.div>
  );
}

export default function LandingPage() {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { scrollY } = useScroll();
  const backgroundY = useTransform(scrollY, [0, 800], [0, 200]);

  useEffect(() => {
    setMounted(true);
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <div className="min-h-screen bg-[#fafaf8] dark:bg-stone-950 text-stone-900 dark:text-stone-50 font-sans antialiased">

      {/* NAV */}
      <motion.header
        animate={{
          backgroundColor: scrolled
            ? "rgba(255, 255, 255, 0.7)"
            : "transparent",
          backdropFilter: scrolled ? "blur(12px)" : "blur(0px)",
        }}
        transition={{ duration: 0.3 }}
        className={`fixed top-0 inset-x-0 z-50 ${
          scrolled
            ? "border-b border-stone-200 dark:border-stone-800 shadow-sm"
            : ""
        }`}
      >
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <motion.a
            href="#"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="flex items-center gap-2 group"
          >
            <motion.div
              whileHover={{ rotate: 6 }}
              className="w-8 h-8 rounded-lg bg-stone-900 dark:bg-amber-500 flex items-center justify-center transition-colors"
            >
              <Pencil className="w-4 h-4 text-white dark:text-stone-900" />
            </motion.div>
            <span className="font-bold text-lg tracking-tight dark:text-white">
              Sketchpad
            </span>
          </motion.a>

          <nav className="hidden md:flex items-center gap-8">
            {NAV_LINKS.map((l) => (
              <motion.a
                key={l}
                href={`#${l.toLowerCase().replace(/\s+/g, "-")}`}
                whileHover={{ color: "#1c1917" }}
                className="text-sm text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-white transition-colors"
              >
                {l}
              </motion.a>
            ))}
          </nav>

          <div className="hidden md:flex items-center gap-3">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
              className="p-2 rounded-lg hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors"
              aria-label="Toggle theme"
            >
              {mounted ? (
                theme === "dark" ? (
                  <Sun className="w-5 h-5" />
                ) : (
                  <Moon className="w-5 h-5" />
                )
              ) : null}
            </motion.button>

            <a
              href="/signin"
              className="text-sm text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-white transition-colors"
            >
              Sign in
            </a>
            <a
              href="/signup"
              className="text-sm text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-white transition-colors"
            >
              Sign up
            </a>
            {/* ✅ FIXED: was href="/canvas/[slug]" */}
            <motion.a
              href="/canvas/123"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="inline-flex items-center gap-1.5 text-sm font-medium bg-stone-900 dark:bg-amber-500 text-white dark:text-stone-900 px-4 py-2 rounded-lg hover:bg-stone-700 dark:hover:bg-amber-400 transition-colors"
            >
              Start drawing <ArrowRight className="w-3.5 h-3.5" />
            </motion.a>
          </div>

          <div className="md:hidden flex items-center gap-2">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
              className="p-2 rounded-lg hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors"
              aria-label="Toggle theme"
            >
              {mounted ? (
                theme === "dark" ? (
                  <Sun className="w-5 h-5" />
                ) : (
                  <Moon className="w-5 h-5" />
                )
              ) : null}
            </motion.button>

            <motion.button
              whileTap={{ scale: 0.95 }}
              className="p-2 rounded-lg hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors"
              onClick={() => setMenuOpen((o) => !o)}
              aria-label="Toggle menu"
            >
              {menuOpen ? (
                <X className="w-5 h-5" />
              ) : (
                <Menu className="w-5 h-5" />
              )}
            </motion.button>
          </div>
        </div>

        <AnimatePresence>
          {menuOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="md:hidden bg-white dark:bg-stone-900 border-t border-stone-100 dark:border-stone-800 px-6 py-4 flex flex-col gap-4"
            >
              {NAV_LINKS.map((l) => (
                <a
                  key={l}
                  href={`#${l.toLowerCase().replace(/\s+/g, "-")}`}
                  className="text-sm text-stone-700 dark:text-stone-300"
                  onClick={() => setMenuOpen(false)}
                >
                  {l}
                </a>
              ))}
              {/* ✅ FIXED: was href="#" */}
              <a
                href="/canvas/123"
                className="inline-flex items-center justify-center gap-1.5 text-sm font-medium bg-stone-900 dark:bg-amber-500 text-white dark:text-stone-900 px-4 py-2.5 rounded-lg"
              >
                Start drawing <ArrowRight className="w-3.5 h-3.5" />
              </a>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.header>

      {/* HERO */}
      <section className="relative pt-32 pb-24 px-6 overflow-hidden">
        <motion.div
          style={{ y: backgroundY }}
          className="absolute top-20 left-1/2 -translate-x-1/2 w-[700px] h-[400px] bg-amber-100 dark:bg-amber-900 rounded-full opacity-30 dark:opacity-10 blur-3xl pointer-events-none"
        />

        <div className="relative max-w-5xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="inline-flex items-center gap-2 text-xs font-medium text-amber-700 dark:text-amber-400 bg-amber-50 dark:bg-amber-950 border border-amber-200 dark:border-amber-800 px-3 py-1.5 rounded-full mb-6"
          >
            <Star className="w-3 h-3 fill-amber-500 text-amber-500" />
            Open-source whiteboard for thinkers
            <ChevronRight className="w-3 h-3" />
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="text-5xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight leading-[1.08] text-stone-900 dark:text-white mb-6"
          >
            Draw ideas the way{" "}
            <span
              className="relative inline-block"
              style={{ fontFamily: "'Caveat', cursive", fontWeight: 600 }}
            >
              <motion.span
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.2, duration: 0.5 }}
                className="relative z-10 text-amber-600 dark:text-amber-400"
              >
                your brain does
              </motion.span>
              <svg
                className="absolute -bottom-1 left-0 w-full"
                height="8"
                viewBox="0 0 200 8"
                preserveAspectRatio="none"
              >
                <motion.path
                  d="M2 6 Q50 2 100 5 Q150 8 198 3"
                  stroke="#f59e0b"
                  strokeWidth="3"
                  fill="none"
                  strokeLinecap="round"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ delay: 0.3, duration: 0.8 }}
                />
              </svg>
            </span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="max-w-2xl mx-auto text-lg text-stone-500 dark:text-stone-400 leading-relaxed mb-10"
          >
            A fast, free, hand-drawn whiteboard for diagrams, brainstorms, and
            everything in between. Works in your browser. No install, no
            friction.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="flex flex-col sm:flex-row items-center justify-center gap-3 mb-16"
          >
            {/* ✅ FIXED: was href="#" */}
            <motion.a
              href="/canvas/123"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="inline-flex items-center gap-2 bg-stone-900 dark:bg-amber-500 text-white dark:text-stone-900 text-sm font-semibold px-6 py-3 rounded-xl hover:bg-stone-700 dark:hover:bg-amber-400 transition-colors shadow-lg shadow-stone-900/10 dark:shadow-amber-500/20"
            >
              <MousePointer2 className="w-4 h-4" /> Open Canvas — it&apos;s free
            </motion.a>
          </motion.div>

          <CanvasPreview />

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.6, duration: 0.5 }}
            className="mt-6 text-xs text-stone-400 dark:text-stone-500"
          >
          </motion.p>
        </div>
      </section>

      {/* FEATURES */}
      <section id="features" className="py-24 px-6 bg-white dark:bg-stone-900 border-t border-stone-100 dark:border-stone-800">
        <div className="max-w-6xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <p className="text-xs font-semibold uppercase tracking-widest text-amber-600 dark:text-amber-400 mb-3">
              Features
            </p>
            <h2 className="text-4xl font-extrabold tracking-tight text-stone-900 dark:text-white">
              Everything you need, nothing you don&apos;t
            </h2>
            <p className="mt-4 max-w-xl mx-auto text-stone-500 dark:text-stone-400">
              Stripped to the essentials so you can focus on thinking, not
              tooling.
            </p>
          </motion.div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {FEATURES.map(({ icon, title, desc }, i) => (
              <AnimatedFeatureCard
                key={title}
                icon={icon}
                title={title}
                desc={desc}
                index={i}
              />
            ))}
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section id="how-it-works" className="py-24 px-6 bg-[#fafaf8] dark:bg-stone-950 border-t border-stone-100 dark:border-stone-800">
        <div className="max-w-5xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <p className="text-xs font-semibold uppercase tracking-widest text-amber-600 dark:text-amber-400 mb-3">
              How It Works
            </p>
            <h2 className="text-4xl font-extrabold tracking-tight text-stone-900 dark:text-white">
              Three steps to your first diagram
            </h2>
          </motion.div>

          <div className="relative grid md:grid-cols-3 gap-8">
            <motion.div
              initial={{ scaleX: 0 }}
              whileInView={{ scaleX: 1 }}
              transition={{ duration: 0.8, delay: 0.2 }}
              viewport={{ once: true }}
              className="hidden md:block absolute top-10 left-[calc(16.67%+1.5rem)] right-[calc(16.67%+1.5rem)] h-px border-t-2 border-dashed border-stone-200 dark:border-stone-800 origin-left"
            />

            {STEPS.map(({ num, title, desc }, i) => (
              <motion.div
                key={num}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: i * 0.15 }}
                viewport={{ once: true }}
                className="relative text-center"
              >
                <motion.div
                  whileHover={{ scale: 1.1 }}
                  className="inline-flex items-center justify-center w-20 h-20 rounded-full border-2 border-stone-200 dark:border-stone-700 bg-white dark:bg-stone-800 shadow-sm mb-6 mx-auto"
                >
                  <span
                    className="text-3xl font-bold text-amber-500"
                    style={{ fontFamily: "'Caveat', cursive" }}
                  >
                    {num}
                  </span>
                </motion.div>
                <h3 className="font-semibold text-stone-900 dark:text-white mb-2">
                  {title}
                </h3>
                <p className="text-sm text-stone-500 dark:text-stone-400 leading-relaxed">
                  {desc}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section id="testimonials" className="py-24 px-6 bg-white dark:bg-stone-900 border-t border-stone-100 dark:border-stone-800">
        <div className="max-w-6xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <p className="text-xs font-semibold uppercase tracking-widest text-amber-600 dark:text-amber-400 mb-3">
              Testimonials
            </p>
            <h2 className="text-4xl font-extrabold tracking-tight text-stone-900 dark:text-white">
              Loved by teams who think visually
            </h2>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-8">
            {TESTIMONIALS.map(({ name, role, avatar, color, stars, quote }, i) => (
              <motion.div
                key={name}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: i * 0.1 }}
                viewport={{ once: true }}
                whileHover={{ y: -5 }}
                className="p-7 rounded-2xl border border-stone-100 dark:border-stone-800 bg-stone-50 dark:bg-stone-800 flex flex-col gap-5"
              >
                <div className="flex gap-0.5">
                  {Array.from({ length: stars }).map((_, j) => (
                    <motion.div
                      key={j}
                      initial={{ opacity: 0, scale: 0 }}
                      whileInView={{ opacity: 1, scale: 1 }}
                      transition={{ delay: j * 0.1 }}
                      viewport={{ once: true }}
                    >
                      <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                    </motion.div>
                  ))}
                </div>
                <p className="text-sm text-stone-600 dark:text-stone-300 leading-relaxed flex-1">
                  &ldquo;{quote}&rdquo;
                </p>
                <div className="flex items-center gap-3">
                  <div
                    className={`w-9 h-9 rounded-full ${color} flex items-center justify-center text-white text-xs font-bold flex-shrink-0`}
                  >
                    {avatar}
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-stone-900 dark:text-white">
                      {name}
                    </p>
                    <p className="text-xs text-stone-400 dark:text-stone-500">
                      {role}
                    </p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* PRICING */}
      <section id="pricing" className="py-24 px-6 bg-[#fafaf8] dark:bg-stone-950 border-t border-stone-100 dark:border-stone-800">
        <div className="max-w-5xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <p className="text-xs font-semibold uppercase tracking-widest text-amber-600 dark:text-amber-400 mb-3">
              Pricing
            </p>
            <h2 className="text-4xl font-extrabold tracking-tight text-stone-900 dark:text-white">
              Simple, honest pricing
            </h2>
            <p className="mt-4 text-stone-500 dark:text-stone-400">
              Start free. Upgrade when you need more.
            </p>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-8 items-start">
            {PLANS.map(({ name, price, period, desc, cta, ctaVariant, highlight, features }, i) => (
              <motion.div
                key={name}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: i * 0.1 }}
                viewport={{ once: true }}
                whileHover={{ y: -10 }}
                className={`rounded-2xl border p-8 flex flex-col gap-6 ${
                  highlight
                    ? "border-stone-900 dark:border-amber-500 bg-stone-900 dark:bg-amber-950 text-white dark:text-amber-50 shadow-2xl shadow-stone-900/20 dark:shadow-amber-500/20 md:-mt-4"
                    : "border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900"
                }`}
              >
                <div>
                  <p
                    className={`text-xs font-semibold uppercase tracking-widest mb-3 ${
                      highlight
                        ? "text-amber-400 dark:text-amber-300"
                        : "text-stone-400 dark:text-stone-500"
                    }`}
                  >
                    {name}
                  </p>
                  <div className="flex items-end gap-1 mb-1">
                    <span
                      className={`text-4xl font-extrabold ${
                        highlight
                          ? "text-white dark:text-amber-100"
                          : "text-stone-900 dark:text-white"
                      }`}
                    >
                      {price}
                    </span>
                    <span
                      className={`text-sm mb-1 ${
                        highlight
                          ? "text-stone-400 dark:text-amber-200"
                          : "text-stone-400 dark:text-stone-500"
                      }`}
                    >
                      /{period}
                    </span>
                  </div>
                  <p
                    className={`text-sm ${
                      highlight
                        ? "text-stone-400 dark:text-amber-100"
                        : "text-stone-500 dark:text-stone-400"
                    }`}
                  >
                    {desc}
                  </p>
                </div>

                <ul className="flex flex-col gap-3">
                  {features.map((f) => (
                    <li key={f} className="flex items-start gap-2.5 text-sm">
                      <ChevronRight
                        className={`w-4 h-4 mt-0.5 flex-shrink-0 ${
                          highlight
                            ? "text-amber-400 dark:text-amber-300"
                            : "text-emerald-500 dark:text-emerald-400"
                        }`}
                      />
                      <span
                        className={
                          highlight
                            ? "text-stone-300 dark:text-amber-50"
                            : "text-stone-600 dark:text-stone-400"
                        }
                      >
                        {f}
                      </span>
                    </li>
                  ))}
                </ul>

                <motion.a
                  href="#"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className={`inline-flex items-center justify-center gap-2 text-sm font-semibold px-5 py-3 rounded-xl transition-colors mt-auto ${
                    ctaVariant === "solid"
                      ? "bg-amber-400 text-stone-900 hover:bg-amber-300 dark:bg-amber-400 dark:text-stone-900 dark:hover:bg-amber-300"
                      : highlight
                      ? "border border-stone-600 dark:border-amber-400 text-stone-300 dark:text-amber-100 hover:border-stone-400 dark:hover:border-amber-300 hover:text-white dark:hover:text-white"
                      : "border border-stone-300 dark:border-stone-700 text-stone-700 dark:text-stone-400 hover:border-stone-400 dark:hover:border-stone-600 hover:bg-stone-50 dark:hover:bg-stone-800"
                  }`}
                >
                  {cta} <ArrowRight className="w-3.5 h-3.5" />
                </motion.a>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA BANNER */}
      <section className="py-24 px-6 bg-stone-900 dark:bg-stone-950 text-white border-t border-stone-800">
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          transition={{ duration: 0.6 }}
          viewport={{ once: true }}
          className="max-w-3xl mx-auto text-center"
        >
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            viewport={{ once: true }}
            className="text-4xl font-extrabold tracking-tight mb-4"
          >
            Your next great idea starts with a blank canvas
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            viewport={{ once: true }}
            className="text-stone-400 mb-10 text-lg"
          >
            Join over 50,000 people who sketch, diagram, and collaborate on
            Sketchpad every day.
          </motion.p>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            viewport={{ once: true }}
            className="flex flex-col sm:flex-row items-center justify-center gap-3"
          >
            {/* ✅ FIXED: was href="#" */}
            <motion.a
              href="/canvas/123"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="inline-flex items-center gap-2 bg-amber-400 text-stone-900 text-sm font-semibold px-6 py-3 rounded-xl hover:bg-amber-300 transition-colors"
            >
              <MousePointer2 className="w-4 h-4" /> Open Canvas for free
            </motion.a>
            <motion.a
              href="#"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="inline-flex items-center gap-2 text-sm font-medium text-stone-400 border border-stone-700 px-6 py-3 rounded-xl hover:border-stone-500 hover:text-stone-300 transition-colors"
            >
              <Download className="w-4 h-4" /> Download desktop app
            </motion.a>
          </motion.div>
        </motion.div>
      </section>

      {/* FOOTER */}
      <footer className="border-t border-stone-100 dark:border-stone-800 bg-white dark:bg-stone-900 py-12 px-6">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-stone-900 dark:bg-amber-500 flex items-center justify-center">
              <Pencil className="w-3.5 h-3.5 text-white dark:text-stone-900" />
            </div>
            <span className="font-bold text-stone-900 dark:text-white">
              Sketchpad
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-sm text-stone-500 dark:text-stone-400">
            {["Product", "Changelog", "Blog", "Privacy", "Terms"].map((l) => (
              <a
                key={l}
                href="#"
                className="hover:text-stone-900 dark:hover:text-white transition-colors"
              >
                {l}
              </a>
            ))}
          </div>

          <p className="text-xs text-stone-400 dark:text-stone-500">
            &copy; {new Date().getFullYear()} Sketchpad. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}