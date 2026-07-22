import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { LandingNav } from "@/components/LandingNav";
import { LandingFooter } from "@/components/LandingFooter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { Mail, MessageSquare, Twitter } from "lucide-react";

export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: [
      { title: "Contact — SkillSwap AI" },
      { name: "description", content: "Get in touch with the SkillSwap AI team." },
      { property: "og:title", content: "Contact SkillSwap AI" },
      { property: "og:description", content: "Questions, partnerships, feedback — we'd love to hear from you." },
    ],
  }),
  component: Contact,
});

function Contact() {
  const [sent, setSent] = useState(false);
  return (
    <div className="min-h-screen bg-background">
      <LandingNav />
      <section className="grid-bg mx-auto max-w-5xl px-6 py-24">
        <div className="grid gap-10 md:grid-cols-2">
          <div>
            <h1 className="font-display text-5xl font-bold">Let's <span className="text-brand-gradient">talk</span></h1>
            <p className="mt-4 text-muted-foreground">Questions, partnerships, product feedback — drop us a line.</p>
            <div className="mt-8 space-y-3 text-sm">
              <a className="flex items-center gap-3 text-muted-foreground hover:text-foreground" href="mailto:hi@skillswap.ai">
                <Mail className="h-4 w-4" /> hi@skillswap.ai
              </a>
              <a className="flex items-center gap-3 text-muted-foreground hover:text-foreground" href="#">
                <Twitter className="h-4 w-4" /> @skillswapai
              </a>
              <div className="flex items-center gap-3 text-muted-foreground">
                <MessageSquare className="h-4 w-4" /> Response within 24 hours
              </div>
            </div>
          </div>
          <form
            onSubmit={(e) => { e.preventDefault(); toast.success("Message sent — we'll be in touch"); setSent(true); }}
            className="glass space-y-4 rounded-2xl p-6"
          >
            <div><Label>Your name</Label><Input required /></div>
            <div><Label>Email</Label><Input type="email" required /></div>
            <div><Label>Message</Label><Textarea rows={5} required /></div>
            <Button type="submit" disabled={sent} className="w-full bg-brand-gradient text-primary-foreground">
              {sent ? "Sent ✓" : "Send message"}
            </Button>
          </form>
        </div>
      </section>
      <LandingFooter />
    </div>
  );
}
