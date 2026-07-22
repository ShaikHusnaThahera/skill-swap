import { createFileRoute } from "@tanstack/react-router";
import { LandingNav } from "@/components/LandingNav";
import { LandingFooter } from "@/components/LandingFooter";
import { Heart, Rocket, Users } from "lucide-react";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "About — SkillSwap AI" },
      { name: "description", content: "SkillSwap AI is on a mission to make peer learning universal, joyful, and money-free." },
      { property: "og:title", content: "About SkillSwap AI" },
      { property: "og:description", content: "Meet the platform behind peer-to-peer learning for students worldwide." },
    ],
  }),
  component: About,
});

function About() {
  return (
    <div className="min-h-screen bg-background">
      <LandingNav />
      <section className="grid-bg mx-auto max-w-4xl px-6 py-24">
        <h1 className="font-display text-5xl font-bold sm:text-6xl">About <span className="text-brand-gradient">SkillSwap AI</span></h1>
        <p className="mt-6 max-w-2xl text-lg text-muted-foreground">
          We believe every student is both a teacher and a learner. SkillSwap AI is a community where
          knowledge is the currency — trade what you know for what you want to learn.
        </p>
        <div className="mt-16 grid gap-6 md:grid-cols-3">
          {[
            { icon: Heart, title: "Why we exist", desc: "Great courses are expensive. Great peers are everywhere. We connect them." },
            { icon: Users, title: "Who we serve", desc: "Students, self-learners, and career switchers across colleges worldwide." },
            { icon: Rocket, title: "Where we're going", desc: "AI-powered matching, live study rooms, and verified skill certifications." },
          ].map((c) => (
            <div key={c.title} className="glass rounded-2xl p-6">
              <div className="mb-3 grid h-11 w-11 place-items-center rounded-xl bg-brand-gradient"><c.icon className="h-5 w-5 text-white" /></div>
              <h3 className="font-display text-lg font-semibold">{c.title}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{c.desc}</p>
            </div>
          ))}
        </div>
      </section>
      <LandingFooter />
    </div>
  );
}
