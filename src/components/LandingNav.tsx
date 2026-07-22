import { Link } from "@tanstack/react-router";
import { Sparkles } from "lucide-react";

export function LandingNav() {
  return (
    <header className="sticky top-0 z-40 border-b border-white/5 bg-background/60 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
        <Link to="/" className="flex items-center gap-2">
          <div className="grid h-8 w-8 place-items-center rounded-lg bg-brand-gradient">
            <Sparkles className="h-4 w-4 text-white" />
          </div>
          <span className="font-display text-lg font-bold">SkillSwap<span className="text-brand-gradient">AI</span></span>
        </Link>
        <nav className="hidden items-center gap-6 text-sm text-muted-foreground md:flex">
          <a href="/#features" className="hover:text-foreground">Features</a>
          <a href="/#how" className="hover:text-foreground">How it works</a>
          <a href="/#faq" className="hover:text-foreground">FAQ</a>
          <Link to="/about" className="hover:text-foreground">About</Link>
          <Link to="/contact" className="hover:text-foreground">Contact</Link>
        </nav>
        <div className="flex items-center gap-2">
          <Link to="/auth" className="hidden rounded-lg px-3 py-1.5 text-sm text-muted-foreground hover:text-foreground sm:block">Login</Link>
          <Link to="/auth" search={{ mode: "register" }} className="rounded-lg bg-brand-gradient px-4 py-2 text-sm font-medium text-primary-foreground glow">
            Get Started
          </Link>
        </div>
      </div>
    </header>
  );
}
