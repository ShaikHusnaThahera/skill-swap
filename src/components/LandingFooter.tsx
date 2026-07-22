import { Link } from "@tanstack/react-router";

export function LandingFooter() {
  return (
    <footer className="border-t border-white/5 bg-background/60">
      <div className="mx-auto grid max-w-7xl gap-8 px-6 py-12 md:grid-cols-4">
        <div>
          <div className="font-display text-lg font-bold">
            SkillSwap<span className="text-brand-gradient">AI</span>
          </div>
          <p className="mt-3 text-sm text-muted-foreground">
            Peer learning & skill exchange platform for students. Teach, learn, grow.
          </p>
        </div>
        <div>
          <h4 className="mb-3 text-sm font-semibold">Product</h4>
          <ul className="space-y-2 text-sm text-muted-foreground">
            <li><a href="/#features">Features</a></li>
            <li><a href="/#how">How it works</a></li>
            <li><Link to="/auth">Sign up</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="mb-3 text-sm font-semibold">Company</h4>
          <ul className="space-y-2 text-sm text-muted-foreground">
            <li><Link to="/about">About</Link></li>
            <li><Link to="/contact">Contact</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="mb-3 text-sm font-semibold">Legal</h4>
          <ul className="space-y-2 text-sm text-muted-foreground">
            <li>Privacy</li>
            <li>Terms</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/5 px-6 py-4 text-center text-xs text-muted-foreground">
        © {new Date().getFullYear()} SkillSwap AI. Built for learners.
      </div>
    </footer>
  );
}
