'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  ArrowRight,
  Award,
  BarChart3,
  BookOpen,
  Bot,
  CheckCircle2,
  Code2,
  Compass,
  GraduationCap,
  Mail,
  MessageSquare,
  Mic,
  Moon,
  Play,
  Rocket,
  Sparkles,
  Star,
  Sun,
  X,
  Zap,
} from 'lucide-react';

const featureCards = [
  {
    title: 'Coding Assessment',
    desc: 'Solve problems and get instant feedback.',
    href: '/coding',
    icon: Code2,
    iconBg: 'from-blue-500 to-indigo-600',
  },
  {
    title: 'Communication Test',
    desc: 'Improve your speaking with AI analysis.',
    href: '/communication',
    icon: MessageSquare,
    iconBg: 'from-sky-500 to-blue-600',
  },
  {
    title: 'Reading Practice',
    desc: 'Enhance comprehension with smart tests.',
    href: '/reading',
    icon: BookOpen,
    iconBg: 'from-violet-500 to-purple-600',
  },
  {
    title: 'AI Assistant',
    desc: 'Ask doubts and learn with AI support.',
    href: '/assistant',
    icon: Bot,
    iconBg: 'from-indigo-500 to-purple-600',
  },
  {
    title: 'Track Progress',
    desc: 'Monitor your growth with detailed analytics.',
    href: '/analytics',
    icon: BarChart3,
    iconBg: 'from-blue-500 to-violet-600',
  },
];

const stats = [
  { label: 'Active Learners', value: '50K+', icon: GraduationCap, color: 'text-indigo-400' },
  { label: 'Satisfaction Rate', value: '98%', icon: Star, color: 'text-amber-400' },
  { label: 'Faster Learning', value: '10x', icon: Zap, color: 'text-yellow-400' },
  { label: 'Personalized Experience', value: '100%', icon: Award, color: 'text-amber-300' },
];

const tracks = [
  {
    title: 'Technical & Coding Mastery',
    tag: 'Live Code Runner',
    desc: 'Practice JavaScript & Python challenges with automated test cases, time-complexity review, and AI debugging tips.',
    href: '/coding',
  },
  {
    title: 'English Speaking & Fluency',
    tag: 'Speech + TTS',
    desc: 'Record spoken answers via Web Speech Recognition and get AI scores on fluency, grammar, and pronunciation clarity.',
    href: '/communication',
  },
  {
    title: 'Reading & Comprehension',
    tag: 'Active Summary AI',
    desc: 'Tackle timed passages, comprehension MCQs, and AI-evaluated written summaries to boost technical reading speed.',
    href: '/reading',
  },
];

export function LandingPageClient({ isSignedIn }: { isSignedIn: boolean }) {
  const [darkMode, setDarkMode] = useState(true);
  const [demoOpen, setDemoOpen] = useState(false);

  const bgMain = darkMode ? 'bg-[#050816] text-slate-100' : 'bg-slate-50 text-slate-900';
  const navSurface = darkMode
    ? 'bg-[#050816]/80 border-indigo-500/15'
    : 'bg-white/85 border-slate-200';
  const cardSurface = darkMode
    ? 'bg-[#0b1128]/80 border-indigo-500/20 hover:border-indigo-400/50'
    : 'bg-white border-slate-200 hover:border-indigo-400 shadow-sm';
  const mutedText = darkMode ? 'text-slate-300' : 'text-slate-600';

  return (
    <div className={`min-h-screen relative overflow-x-clip transition-colors duration-300 ${bgMain}`}>
      {/* Ambient Cosmic Glows */}
      {darkMode && (
        <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
          <div className="absolute -top-40 -left-32 h-[520px] w-[520px] rounded-full bg-blue-600/20 blur-[140px]" />
          <div className="absolute top-12 right-0 h-[560px] w-[560px] rounded-full bg-indigo-600/20 blur-[150px]" />
          <div className="absolute bottom-0 left-1/3 h-[420px] w-[640px] rounded-full bg-violet-700/15 blur-[150px]" />
          {/* Subtle glowing wave line */}
          <svg
            viewBox="0 0 1440 320"
            className="absolute top-[520px] left-0 w-full opacity-35"
            preserveAspectRatio="none"
          >
            <path
              fill="none"
              stroke="url(#waveGrad)"
              strokeWidth="2"
              d="M0,160 C320,260 620,60 960,160 C1200,230 1350,120 1440,90"
            />
            <defs>
              <linearGradient id="waveGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#38bdf8" />
                <stop offset="50%" stopColor="#6366f1" />
                <stop offset="100%" stopColor="#a855f7" />
              </linearGradient>
            </defs>
          </svg>
        </div>
      )}

      {/* Navbar */}
      <header className={`sticky top-0 z-40 border-b backdrop-blur-xl ${navSurface}`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-18 flex items-center justify-between gap-4">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2.5 shrink-0">
            <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-cyan-400 via-blue-600 to-violet-600 p-[1px] shadow-lg shadow-blue-600/30">
              <div className="h-full w-full rounded-[11px] bg-[#070d24] flex items-center justify-center">
                <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none">
                  <path
                    d="M12 2L4 5.5V11.5C4 16.5 7.4 20.9 12 22C16.6 20.9 20 16.5 20 11.5V5.5L12 2Z"
                    stroke="url(#logoGrad)"
                    strokeWidth="2"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M13.5 7L9.5 12H12.5L10.5 17L14.5 12H11.5L13.5 7Z"
                    fill="#38bdf8"
                  />
                  <defs>
                    <linearGradient id="logoGrad" x1="4" y1="2" x2="20" y2="22">
                      <stop stopColor="#38bdf8" />
                      <stop offset="1" stopColor="#818cf8" />
                    </linearGradient>
                  </defs>
                </svg>
              </div>
            </div>
            <span className="font-bold text-lg tracking-tight">SkillPulse AI</span>
          </Link>

          {/* Center Nav Links */}
          <nav className="hidden md:flex items-center gap-1 text-sm font-medium">
            <a
              href="#home"
              className="rounded-full bg-gradient-to-r from-blue-600 to-violet-600 px-4 py-1.5 text-white shadow-md shadow-indigo-600/30"
            >
              Home
            </a>
            <a
              href="#features"
              className={`rounded-full px-3.5 py-1.5 transition hover:text-indigo-400 ${mutedText}`}
            >
              Features
            </a>
            <a
              href="#courses"
              className={`rounded-full px-3.5 py-1.5 transition hover:text-indigo-400 ${mutedText}`}
            >
              Courses
            </a>
            <Link
              href="/dashboard"
              className={`rounded-full px-3.5 py-1.5 transition hover:text-indigo-400 ${mutedText}`}
            >
              Dashboard
            </Link>
            <a
              href="#about"
              className={`rounded-full px-3.5 py-1.5 transition hover:text-indigo-400 ${mutedText}`}
            >
              About
            </a>
            <a
              href="#contact"
              className={`rounded-full px-3.5 py-1.5 transition hover:text-indigo-400 ${mutedText}`}
            >
              Contact
            </a>
          </nav>

          {/* Right Controls */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setDarkMode((prev) => !prev)}
              aria-label="Toggle color theme"
              className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1.5 text-xs transition cursor-pointer ${
                darkMode
                  ? 'border-indigo-500/30 bg-slate-900/80 text-slate-300'
                  : 'border-slate-300 bg-slate-100 text-slate-700'
              }`}
            >
              <Sun className={`h-3.5 w-3.5 ${!darkMode ? 'text-amber-500' : 'text-slate-400'}`} />
              <Moon className={`h-3.5 w-3.5 ${darkMode ? 'text-indigo-300' : 'text-slate-400'}`} />
            </button>

            <Link
              href={isSignedIn ? '/dashboard' : '/login'}
              className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600 px-4 py-2 text-sm font-semibold text-white shadow-lg shadow-indigo-600/30 hover:brightness-110 transition"
            >
              {isSignedIn ? 'Open Dashboard' : 'Open Dashboard'}
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </header>

      <main id="home" className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 pt-10 pb-20 space-y-16">
        {/* Hero Split Section */}
        <section className="grid lg:grid-cols-12 gap-10 items-center pt-2">
          {/* Left Copy */}
          <div className="lg:col-span-6 space-y-6">
            <div
              className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-medium ${
                darkMode
                  ? 'border-indigo-400/30 bg-indigo-500/10 text-indigo-200'
                  : 'border-indigo-200 bg-indigo-50 text-indigo-700'
              }`}
            >
              <Sparkles className="h-3.5 w-3.5 text-cyan-400" />
              AI-Powered Learning Platform
            </div>

            <h1 className="text-4xl sm:text-5xl xl:text-[52px] font-extrabold tracking-tight leading-[1.12]">
              Improve Your Coding, English Communication &amp; Reading Skills with{' '}
              <span className="relative inline-block bg-gradient-to-r from-cyan-400 via-blue-400 to-violet-400 bg-clip-text text-transparent">
                Adaptive AI
                <span className="absolute -bottom-1 left-0 right-0 h-1 rounded-full bg-gradient-to-r from-cyan-400 to-violet-500 opacity-80" />
              </span>
            </h1>

            <p className={`text-base sm:text-lg leading-relaxed max-w-xl ${mutedText}`}>
              SkillPulse AI analyzes your current skill level, runs real coding and speaking
              assessments, pinpoints weak areas, and generates a personalized daily learning
              roadmap.
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-1">
              <Link
                href={isSignedIn ? '/onboarding' : '/signup'}
                className="inline-flex items-center gap-2.5 rounded-full bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600 px-6 py-3.5 text-sm font-semibold text-white shadow-xl shadow-blue-600/30 hover:brightness-110 transition"
              >
                <Rocket className="h-4 w-4" />
                Start Free Skill Evaluation
                <ArrowRight className="h-4 w-4" />
              </Link>

              <button
                type="button"
                onClick={() => setDemoOpen(true)}
                className={`inline-flex items-center gap-2.5 rounded-full border px-5 py-3.5 text-sm font-semibold transition cursor-pointer ${
                  darkMode
                    ? 'border-indigo-400/30 bg-slate-900/70 text-slate-100 hover:bg-slate-800/90'
                    : 'border-slate-300 bg-white text-slate-800 hover:bg-slate-100'
                }`}
              >
                <span className="h-6 w-6 rounded-full bg-indigo-500/20 border border-indigo-400/40 flex items-center justify-center text-indigo-300">
                  <Play className="h-3 w-3 fill-current ml-0.5" />
                </span>
                Watch Demo
              </button>
            </div>
          </div>

          {/* Right Hero Illustration + Floating Cards */}
          <div className="lg:col-span-6 relative flex items-center justify-center">
            <div className="relative w-full max-w-[560px]">
              {/* Halo Ring */}
              <div className="absolute inset-6 rounded-full bg-gradient-to-tr from-blue-600/30 via-indigo-500/20 to-violet-600/30 blur-2xl" />

              {/* Hero Artwork */}
              <div className="relative rounded-3xl overflow-hidden border border-indigo-500/25 bg-[#060b20] shadow-2xl shadow-blue-950/60">
                <Image
                  src="/images/hero-student.jpg"
                  alt="Student learning coding and communication with SkillPulse AI"
                  width={1024}
                  height={768}
                  priority
                  className="w-full h-[340px] sm:h-[380px] object-cover object-center"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#050816] via-transparent to-transparent opacity-70" />
              </div>

              {/* Floating Card 1: Coding Assessment */}
              <Link
                href="/coding"
                className="hidden sm:flex items-center gap-3 rounded-2xl border border-cyan-400/30 bg-[#0b1330]/85 backdrop-blur-md px-4 py-2.5 shadow-xl absolute top-6 -left-4 hover:scale-105 transition"
              >
                <span className="h-9 w-9 rounded-xl bg-blue-500/20 border border-blue-400/40 flex items-center justify-center text-cyan-300">
                  <Code2 className="h-4 w-4" />
                </span>
                <div className="text-xs">
                  <div className="font-semibold text-white">Coding</div>
                  <div className="text-slate-300 flex items-center gap-1">
                    Assessment <CheckCircle2 className="h-3.5 w-3.5 text-cyan-400" />
                  </div>
                </div>
              </Link>

              {/* Floating Card 2: AI Assistant */}
              <Link
                href="/assistant"
                className="hidden sm:flex items-center gap-3 rounded-2xl border border-indigo-400/35 bg-[#0b1330]/85 backdrop-blur-md px-4 py-2.5 shadow-xl absolute top-10 -right-3 hover:scale-105 transition"
              >
                <span className="h-9 w-9 rounded-xl bg-indigo-500/25 border border-indigo-400/40 flex items-center justify-center text-cyan-300">
                  <Bot className="h-4 w-4" />
                </span>
                <div className="text-xs">
                  <div className="font-semibold text-white">AI Assistant</div>
                  <div className="text-cyan-300">Always Here</div>
                </div>
              </Link>

              {/* Floating Card 3: Personalized Learning Path */}
              <Link
                href="/learning-path"
                className="hidden sm:flex items-center gap-3 rounded-2xl border border-violet-400/35 bg-[#0b1330]/85 backdrop-blur-md px-4 py-2.5 shadow-xl absolute bottom-14 -right-2 hover:scale-105 transition"
              >
                <span className="h-9 w-9 rounded-xl bg-violet-500/25 border border-violet-400/40 flex items-center justify-center text-indigo-300">
                  <Compass className="h-4 w-4" />
                </span>
                <div className="text-xs">
                  <div className="font-semibold text-white">Personalized</div>
                  <div className="text-slate-300">Learning Path</div>
                </div>
              </Link>

              <p className="hidden sm:block absolute -bottom-2 right-4 text-xs italic text-indigo-200/80 tracking-wide">
                Learn Smarter... Grow Faster...
              </p>
            </div>
          </div>
        </section>

        {/* Glass Stats Strip */}
        <section
          className={`rounded-2xl border backdrop-blur-xl px-6 py-5 grid grid-cols-2 lg:grid-cols-4 gap-6 ${
            darkMode
              ? 'border-indigo-500/25 bg-[#0b1128]/75 shadow-lg shadow-indigo-950/30'
              : 'border-slate-200 bg-white shadow-sm'
          }`}
        >
          {stats.map((s) => {
            const Icon = s.icon;
            return (
              <div key={s.label} className="flex items-center justify-center gap-3.5">
                <div className="h-11 w-11 rounded-xl bg-indigo-500/10 border border-indigo-400/20 flex items-center justify-center">
                  <Icon className={`h-5 w-5 ${s.color}`} />
                </div>
                <div>
                  <div className="text-2xl font-bold leading-none">{s.value}</div>
                  <div className={`text-xs mt-1 ${mutedText}`}>{s.label}</div>
                </div>
              </div>
            );
          })}
        </section>

        {/* Everything You Need to Succeed (5 Cards) */}
        <section id="features" className="space-y-8 pt-4">
          <div className="text-center space-y-3">
            <div
              className={`inline-flex items-center rounded-full border px-3.5 py-1 text-xs font-medium ${
                darkMode
                  ? 'border-indigo-400/30 bg-indigo-500/10 text-indigo-200'
                  : 'border-indigo-200 bg-indigo-50 text-indigo-700'
              }`}
            >
              Powerful Features
            </div>
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight">
              Everything You Need to{' '}
              <span className="bg-gradient-to-r from-cyan-400 to-violet-400 bg-clip-text text-transparent">
                Succeed
              </span>
            </h2>
            <p className={`text-sm sm:text-base max-w-2xl mx-auto ${mutedText}`}>
              A complete AI-powered learning ecosystem designed for your growth.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {featureCards.map((card) => {
              const Icon = card.icon;
              return (
                <Link
                  key={card.title}
                  href={card.href}
                  className={`group rounded-2xl border p-5 flex flex-col justify-between min-h-[195px] transition-all duration-200 hover:-translate-y-1 ${cardSurface}`}
                >
                  <div className="space-y-4">
                    <div
                      className={`h-11 w-11 rounded-xl bg-gradient-to-br ${card.iconBg} flex items-center justify-center text-white shadow-lg shadow-indigo-600/25`}
                    >
                      <Icon className="h-5 w-5" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-base">{card.title}</h3>
                      <p className={`text-xs mt-1.5 leading-relaxed ${mutedText}`}>{card.desc}</p>
                    </div>
                  </div>

                  <div className="flex justify-end pt-4">
                    <span className="h-8 w-8 rounded-full bg-gradient-to-r from-blue-600 to-violet-600 text-white flex items-center justify-center group-hover:scale-110 transition shadow-md shadow-indigo-600/30">
                      <ArrowRight className="h-4 w-4" />
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>

        {/* Courses / Learning Tracks */}
        <section id="courses" className="space-y-6 pt-4">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <h2 className="text-2xl sm:text-3xl font-bold">Core Learning Tracks</h2>
              <p className={`text-sm mt-1 ${mutedText}`}>
                Personalized daily tasks, interactive assessments, and AI feedback across 3 pillars.
              </p>
            </div>
            <Link
              href="/learning-path"
              className="text-sm font-semibold text-indigo-400 hover:text-indigo-300 inline-flex items-center gap-1"
            >
              View Personalized Roadmap <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid md:grid-cols-3 gap-5">
            {tracks.map((track) => (
              <Link
                key={track.title}
                href={track.href}
                className={`rounded-2xl border p-6 space-y-3 transition ${cardSurface}`}
              >
                <span className="inline-block rounded-full border border-cyan-400/30 bg-cyan-500/10 px-2.5 py-0.5 text-[11px] font-medium text-cyan-300">
                  {track.tag}
                </span>
                <h3 className="font-semibold text-lg">{track.title}</h3>
                <p className={`text-sm leading-relaxed ${mutedText}`}>{track.desc}</p>
              </Link>
            ))}
          </div>
        </section>

        {/* About / Workflow */}
        <section id="about" className={`rounded-3xl border p-8 sm:p-10 space-y-6 ${cardSurface}`}>
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h2 className="text-2xl font-bold">How SkillPulse AI Works</h2>
              <p className={`text-sm mt-1 ${mutedText}`}>
                Continuous assessment, AI evaluation, weak-area detection, and daily email reminders.
              </p>
            </div>
            <Link
              href="/reminders"
              className="inline-flex items-center gap-2 rounded-full border border-cyan-400/30 bg-cyan-500/10 px-4 py-2 text-xs font-medium text-cyan-300"
            >
              <Mail className="h-3.5 w-3.5" />
              Daily Email Reminders Included
            </Link>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {[
              '1. Create secure account & student profile',
              '2. Complete initial skill evaluation baseline',
              '3. Unlock dashboard & AI-generated daily tasks',
              '4. Run coding, speaking & reading assessments',
              '5. Get instant Gemini AI feedback & weak-area alerts',
              '6. Track progress, history & weekly roadmap',
            ].map((step) => (
              <div
                key={step}
                className={`flex items-start gap-2.5 rounded-xl border p-4 text-sm ${
                  darkMode ? 'border-slate-800 bg-slate-950/60' : 'border-slate-200 bg-slate-50'
                }`}
              >
                <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
                <span>{step}</span>
              </div>
            ))}
          </div>
        </section>

        {/* Footer / Contact */}
        <footer
          id="contact"
          className={`border-t pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs ${
            darkMode ? 'border-slate-800/80 text-slate-400' : 'border-slate-200 text-slate-500'
          }`}
        >
          <div>
            <span className="font-semibold text-indigo-400">SkillPulse AI</span> &bull; AI Enabled
            Learning Platform
          </div>
          <div className="flex items-center gap-5">
            <Link href="/assistant" className="hover:text-indigo-400 transition">
              AI Assistant
            </Link>
            <Link href="/dashboard" className="hover:text-indigo-400 transition">
              Dashboard
            </Link>
            <Link href="/reminders" className="hover:text-indigo-400 transition">
              Email Reminders
            </Link>
          </div>
        </footer>
      </main>

      {/* Interactive Demo Modal */}
      {demoOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
          <div className="max-w-xl w-full rounded-3xl border border-indigo-500/30 bg-[#0b1128] text-slate-100 p-6 sm:p-8 space-y-5 shadow-2xl">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-indigo-300 font-semibold">
                <Sparkles className="h-5 w-5" />
                SkillPulse AI Interactive Walkthrough
              </div>
              <button
                type="button"
                onClick={() => setDemoOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 cursor-pointer"
                aria-label="Close demo"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-3 text-sm text-slate-300">
              <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-4 flex gap-3">
                <Code2 className="h-5 w-5 text-cyan-400 shrink-0 mt-0.5" />
                <div>
                  <div className="font-semibold text-white">Real Code Execution + AI Review</div>
                  <p className="text-xs text-slate-400 mt-1">
                    Run JavaScript test cases live in the sandbox and receive Gemini feedback on
                    complexity, edge cases, and readability.
                  </p>
                </div>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-4 flex gap-3">
                <Mic className="h-5 w-5 text-indigo-400 shrink-0 mt-0.5" />
                <div>
                  <div className="font-semibold text-white">Voice Speaking &amp; Reading Tests</div>
                  <p className="text-xs text-slate-400 mt-1">
                    Speak directly using Web Speech Recognition, listen via Text-to-Speech, and get
                    instant fluency &amp; grammar scoring.
                  </p>
                </div>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-4 flex gap-3">
                <Bot className="h-5 w-5 text-violet-400 shrink-0 mt-0.5" />
                <div>
                  <div className="font-semibold text-white">24/7 AI Student Tutor</div>
                  <p className="text-xs text-slate-400 mt-1">
                    Ask doubts anytime and follow your 4-week personalized learning path and daily
                    tasks.
                  </p>
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setDemoOpen(false)}
                className="rounded-full border border-slate-700 px-4 py-2 text-xs font-semibold text-slate-300 hover:bg-slate-800 cursor-pointer"
              >
                Close
              </button>
              <Link
                href={isSignedIn ? '/dashboard' : '/signup'}
                className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-blue-600 to-violet-600 px-5 py-2 text-xs font-semibold text-white"
              >
                {isSignedIn ? 'Open Dashboard' : 'Start Free Evaluation'}
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
