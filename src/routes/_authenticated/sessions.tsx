import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { AppShell } from "@/components/AppShell";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { toast } from "sonner";
import { Calendar, Plus, Video, ExternalLink } from "lucide-react";

export const Route = createFileRoute("/_authenticated/sessions")({
  head: () => ({ meta: [{ title: "Sessions — SkillSwap AI" }] }),
  component: SessionsPage,
});

function SessionsPage() {
  const { user } = Route.useRouteContext();
  const qc = useQueryClient();

  const { data: sessions = [] } = useQuery({
    queryKey: ["sessions", user.id],
    queryFn: async () => {
      const { data } = await supabase.from("sessions")
        .select("*")
        .or(`mentor_id.eq.${user.id},learner_id.eq.${user.id}`)
        .order("scheduled_at", { ascending: true });
      return data ?? [];
    },
  });

  const { data: profiles = [] } = useQuery({
    queryKey: ["all-profiles"],
    queryFn: async () => (await supabase.from("profiles").select("id, full_name")).data ?? [],
  });
  const nameById = Object.fromEntries(profiles.map((p: any) => [p.id, p.full_name]));

  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ title: "", partner: "", when: "", duration: 60, link: "", role: "mentor" as "mentor" | "learner" });

  const create = useMutation({
    mutationFn: async () => {
      if (!form.title || !form.partner || !form.when) throw new Error("Fill all required fields");
      const { error } = await supabase.from("sessions").insert({
        title: form.title,
        mentor_id: form.role === "mentor" ? user.id : form.partner,
        learner_id: form.role === "learner" ? user.id : form.partner,
        scheduled_at: new Date(form.when).toISOString(),
        duration_min: form.duration,
        meeting_link: form.link,
      });
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Session booked");
      qc.invalidateQueries({ queryKey: ["sessions"] });
      setOpen(false);
      setForm({ title: "", partner: "", when: "", duration: 60, link: "", role: "mentor" });
    },
    onError: (e: any) => toast.error(e.message),
  });

  const now = Date.now();
  const upcoming = sessions.filter((s: any) => new Date(s.scheduled_at).getTime() >= now && s.status === "scheduled");
  const past = sessions.filter((s: any) => new Date(s.scheduled_at).getTime() < now || s.status !== "scheduled");

  const partnerOptions = profiles.filter((p: any) => p.id !== user.id);

  return (
    <AppShell
      title="Sessions"
      subtitle="Your scheduled learning sessions"
      action={
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button className="bg-brand-gradient text-primary-foreground"><Plus className="mr-1 h-4 w-4" /> Book</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader><DialogTitle>Book a session</DialogTitle></DialogHeader>
            <div className="space-y-3">
              <div>
                <Label>Title</Label>
                <Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="React fundamentals" />
              </div>
              <div>
                <Label>Partner</Label>
                <Select value={form.partner} onValueChange={(v) => setForm({ ...form, partner: v })}>
                  <SelectTrigger><SelectValue placeholder="Choose a peer" /></SelectTrigger>
                  <SelectContent>
                    {partnerOptions.map((p: any) => <SelectItem key={p.id} value={p.id}>{p.full_name || "Unnamed"}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Your role</Label>
                <Select value={form.role} onValueChange={(v: any) => setForm({ ...form, role: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="mentor">I'm teaching</SelectItem>
                    <SelectItem value="learner">I'm learning</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label>When</Label>
                  <Input type="datetime-local" value={form.when} onChange={(e) => setForm({ ...form, when: e.target.value })} />
                </div>
                <div>
                  <Label>Duration (min)</Label>
                  <Input type="number" value={form.duration} onChange={(e) => setForm({ ...form, duration: parseInt(e.target.value) || 60 })} />
                </div>
              </div>
              <div>
                <Label>Meeting link</Label>
                <Input value={form.link} onChange={(e) => setForm({ ...form, link: e.target.value })} placeholder="https://meet.google.com/…" />
              </div>
            </div>
            <DialogFooter>
              <Button onClick={() => create.mutate()} disabled={create.isPending} className="bg-brand-gradient text-primary-foreground">Book session</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      }
    >
      <section className="mb-8">
        <h2 className="mb-3 font-display text-sm font-semibold uppercase tracking-wider text-muted-foreground">Upcoming</h2>
        {upcoming.length === 0 ? (
          <Card className="glass p-8 text-center text-sm text-muted-foreground">No upcoming sessions.</Card>
        ) : (
          <div className="grid gap-3">
            {upcoming.map((s: any) => {
              const partner = s.mentor_id === user.id ? s.learner_id : s.mentor_id;
              return (
                <Card key={s.id} className="glass p-4">
                  <div className="flex items-center gap-4">
                    <div className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-brand-gradient">
                      <Calendar className="h-5 w-5 text-white" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="font-medium">{s.title}</div>
                      <div className="text-xs text-muted-foreground">
                        with {nameById[partner] ?? "Peer"} · {new Date(s.scheduled_at).toLocaleString()} · {s.duration_min}m
                      </div>
                    </div>
                    <Badge variant="secondary">{s.mentor_id === user.id ? "Teaching" : "Learning"}</Badge>
                    {s.meeting_link && (
                      <Button asChild size="sm" variant="outline">
                        <a href={s.meeting_link} target="_blank" rel="noopener noreferrer"><Video className="mr-1 h-3 w-3" /> Join</a>
                      </Button>
                    )}
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </section>

      <section>
        <h2 className="mb-3 font-display text-sm font-semibold uppercase tracking-wider text-muted-foreground">Past</h2>
        {past.length === 0 ? (
          <Card className="glass p-8 text-center text-sm text-muted-foreground">No past sessions yet.</Card>
        ) : (
          <div className="grid gap-3">
            {past.map((s: any) => (
              <Card key={s.id} className="glass p-4 opacity-70">
                <div className="flex items-center gap-4">
                  <div className="grid h-10 w-10 place-items-center rounded-xl bg-muted"><Calendar className="h-4 w-4" /></div>
                  <div className="min-w-0 flex-1">
                    <div className="font-medium">{s.title}</div>
                    <div className="text-xs text-muted-foreground">{new Date(s.scheduled_at).toLocaleDateString()}</div>
                  </div>
                  <Badge variant="outline">{s.status}</Badge>
                </div>
              </Card>
            ))}
          </div>
        )}
      </section>
    </AppShell>
  );
}
