import { createFileRoute, Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import {
  ArrowRight, Users, Calendar, MessageSquare, Star, Trophy, Zap,
  BookOpen, Sparkles, Rocket, Brain, Search,
} from "lucide-react";
import { LandingNav } from "@/components/LandingNav";
import { LandingFooter } from "@/components/LandingFooter";

export const Route = createFileRoute("/")({ component: Landing });

const features = [
  { icon: Users, title: "Peer Matching", desc: "Find students who know what you want to learn — and want what you can teach." },
  { icon: Calendar, title: "Session Booking", desc: "Schedule 1:1 sessions with built-in meeting links and reminders." },
  { icon: MessageSquare, title: "Real-time Chat", desc: "Discuss topics, share resources, and stay in sync between sessions." },
  { icon: Star, title: "Ratings & Reviews", desc: "Build reputation with 5-star reviews from real learning partners." },
  { icon: Brain, title: "AI Recommendations", desc: "Smart suggestions for mentors, skills, and weekly learning challenges." },
  { icon: Trophy, title: "XP, Streaks & Badges", desc: "Stay motivated with gamified progress, streaks and achievements." },
];

const steps = [
  { icon: Rocket, title: "Create your profile", desc: "Add skills you know and skills you want to learn." },
  { icon: Search, title: "Find your match", desc: "Search students by skill, college, or experience." },
  { icon: BookOpen, title: "Learn together", desc: "Book sessions, chat, exchange knowledge — no money involved." },
];

const stats = [
  { v: "10k+", l: "Students" },
  { v: "50k+", l: "Skill exchanges" },
  { v: "200+", l: "Colleges" },
  { v: "4.9★", l: "Average rating" },
];

const testimonials = [
  { name: "Aisha K.", role: "IIT Bombay · CS", quote: "Traded React lessons for machine learning tutoring. Made 3 real friends and finally understood transformers." },
  { name: "Rohan M.", role: "NIT Trichy · ECE", quote: "The gamification made me stick with DSA. Hit a 47-day streak and cracked my dream internship." },
  { name: "Priya S.", role: "BITS Pilani · Design", quote: "I taught Figma, learned Python. SkillSwap is genuinely the best thing to happen to my study routine." },
];

const faqs = [
  { q: "Is SkillSwap AI free?", a: "Yes, completely. You exchange skills — no money changes hands." },
  { q: "Who can join?", a: "Any student who wants to learn or teach a skill. Verified via college email." },
  { q: "How do sessions work?", a: "Book a slot, get a meeting link, meet 1:1, then rate each other. Simple." },
  { q: "Can I teach and learn multiple skills?", a: "Absolutely. Most active members swap 3-5 different skills at once." },
];

function Landing() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <LandingNav />

      {/* Hero */}
      <section className="grid-bg relative overflow-hidden">
        <div className="mx-auto max-w-7xl px-6 py-24 sm:py-32">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="mx-auto max-w-3xl text-center"
          >
            <div className="glass mx-auto mb-6 inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-xs">
              <Sparkles className="h-3.5 w-3.5 text-brand" />
              <span className="text-muted-foreground">AI-powered peer learning · Now in beta</span>
            </div>
            <h1 className="text-4xl font-bold leading-[1.05] tracking-tight sm:text-6xl md:text-7xl">
              Trade skills.<br />
              <span className="text-brand-gradient">Grow together.</span>
            </h1>
            <p className="mx-auto mt-6 max-w-2xl text-lg text-muted-foreground">
              SkillSwap AI connects students who want to learn with students who want to teach.
              No money. Just knowledge, community, and momentum.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <Link to="/auth" search={{ mode: "register" }} className="group inline-flex items-center gap-2 rounded-xl bg-brand-gradient px-6 py-3 text-sm font-medium text-primary-foreground glow transition-transform hover:scale-[1.02]">
                Start swapping <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Link>
              <a href="#features" className="glass inline-flex items-center rounded-xl px-6 py-3 text-sm font-medium">
                Explore features
              </a>
            </div>
          </motion.div>

          {/* Hero cards preview */}
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="mx-auto mt-16 grid max-w-5xl gap-4 sm:grid-cols-3"
          >
            {[
              { icon: Users, label: "Match with Aisha", sub: "wants React · offers ML" },
              { icon: Calendar, label: "Session at 6pm", sub: "System Design · 45 min" },
              { icon: Trophy, label: "12-day streak", sub: "+320 XP this week" },
            ].map((c, i) => (
              <div key={i} className="glass rounded-2xl p-5 transition-transform hover:-translate-y-1">
                <div className="mb-4 grid h-10 w-10 place-items-center rounded-xl bg-brand-gradient">
                  <c.icon className="h-5 w-5 text-white" />
                </div>
                <div className="font-semibold">{c.label}</div>
                <div className="text-sm text-muted-foreground">{c.sub}</div>
              </div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Stats */}
      <section className="border-y border-white/5 bg-card/30">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-6 px-6 py-10 md:grid-cols-4">
          {stats.map((s) => (
            <div key={s.l} className="text-center">
              <div className="text-brand-gradient text-3xl font-bold sm:text-4xl">{s.v}</div>
              <div className="mt-1 text-sm text-muted-foreground">{s.l}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section id="features" className="mx-auto max-w-7xl px-6 py-24">
        <div className="mx-auto max-w-2xl text-center">
          <div className="text-brand-gradient text-sm font-semibold uppercase tracking-wider">Features</div>
          <h2 className="mt-3 text-3xl font-bold sm:text-5xl">Everything you need to learn faster</h2>
          <p className="mt-4 text-muted-foreground">A complete toolkit built around peer learning — from matching to mastery.</p>
        </div>
        <div className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((f) => (
            <div key={f.title} className="glass group rounded-2xl p-6 transition-all hover:border-brand/40">
              <div className="mb-4 grid h-11 w-11 place-items-center rounded-xl bg-brand-gradient glow">
                <f.icon className="h-5 w-5 text-white" />
              </div>
              <h3 className="text-lg font-semibold">{f.title}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section id="how" className="relative bg-card/30 py-24">
        <div className="mx-auto max-w-7xl px-6">
          <div className="mx-auto max-w-2xl text-center">
            <div className="text-brand-gradient text-sm font-semibold uppercase tracking-wider">How it works</div>
            <h2 className="mt-3 text-3xl font-bold sm:text-5xl">Three steps to your first swap</h2>
          </div>
          <div className="mt-14 grid gap-6 md:grid-cols-3">
            {steps.map((s, i) => (
              <div key={s.title} className="glass rounded-2xl p-8">
                <div className="mb-4 flex items-center gap-3">
                  <div className="grid h-10 w-10 place-items-center rounded-xl bg-brand-gradient text-white font-bold">{i + 1}</div>
                  <s.icon className="h-5 w-5 text-brand" />
                </div>
                <h3 className="text-xl font-semibold">{s.title}</h3>
                <p className="mt-2 text-muted-foreground">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="mx-auto max-w-7xl px-6 py-24">
        <div className="mx-auto max-w-2xl text-center">
          <div className="text-brand-gradient text-sm font-semibold uppercase tracking-wider">Testimonials</div>
          <h2 className="mt-3 text-3xl font-bold sm:text-5xl">Loved by students</h2>
        </div>
        <div className="mt-14 grid gap-4 md:grid-cols-3">
          {testimonials.map((t) => (
            <div key={t.name} className="glass rounded-2xl p-6">
              <div className="mb-3 flex gap-0.5">
                {[...Array(5)].map((_, i) => <Star key={i} className="h-4 w-4 fill-brand text-brand" />)}
              </div>
              <p className="text-sm">{t.quote}</p>
              <div className="mt-4">
                <div className="text-sm font-semibold">{t.name}</div>
                <div className="text-xs text-muted-foreground">{t.role}</div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="bg-card/30 py-24">
        <div className="mx-auto max-w-3xl px-6">
          <div className="mx-auto max-w-2xl text-center">
            <div className="text-brand-gradient text-sm font-semibold uppercase tracking-wider">FAQ</div>
            <h2 className="mt-3 text-3xl font-bold sm:text-5xl">Questions, answered</h2>
          </div>
          <div className="mt-10 space-y-3">
            {faqs.map((f) => (
              <details key={f.q} className="glass group rounded-2xl p-6">
                <summary className="cursor-pointer list-none font-semibold flex items-center justify-between">
                  {f.q}
                  <Zap className="h-4 w-4 text-brand transition-transform group-open:rotate-45" />
                </summary>
                <p className="mt-3 text-sm text-muted-foreground">{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-5xl px-6 py-24">
        <div className="glass grid-bg rounded-3xl p-12 text-center">
          <h2 className="text-3xl font-bold sm:text-5xl">Ready to level up?</h2>
          <p className="mx-auto mt-4 max-w-xl text-muted-foreground">
            Join thousands of students already trading skills and building the future together.
          </p>
          <Link to="/auth" search={{ mode: "register" }} className="mt-8 inline-flex items-center gap-2 rounded-xl bg-brand-gradient px-6 py-3 text-sm font-medium text-primary-foreground glow">
            Create your free account <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>

      <LandingFooter />
    </div>
  );
}
