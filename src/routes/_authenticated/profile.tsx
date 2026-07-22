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
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { toast } from "sonner";
import { Plus, X, Github, Linkedin, Globe, MapPin, GraduationCap } from "lucide-react";
import { SKILL_CATEGORIES, SKILL_LEVELS } from "@/lib/constants";

export const Route = createFileRoute("/_authenticated/profile")({
  head: () => ({ meta: [{ title: "My Profile — SkillSwap AI" }] }),
  component: ProfilePage,
});

function ProfilePage() {
  const { user } = Route.useRouteContext();
  const qc = useQueryClient();

  const { data: profile } = useQuery({
    queryKey: ["profile", user.id],
    queryFn: async () => {
      const { data } = await supabase.from("profiles").select("*").eq("id", user.id).maybeSingle();
      return data;
    },
  });

  const { data: skills = [] } = useQuery({
    queryKey: ["my-skills", user.id],
    queryFn: async () => {
      const { data } = await supabase.from("skills").select("*").eq("user_id", user.id).order("created_at", { ascending: false });
      return data ?? [];
    },
  });

  const [form, setForm] = useState<any>({});
  const editing = { ...profile, ...form };

  const saveProfile = useMutation({
    mutationFn: async () => {
      const { error } = await supabase.from("profiles").update({
        full_name: editing.full_name,
        college: editing.college,
        branch: editing.branch,
        year: editing.year,
        bio: editing.bio,
        location: editing.location,
        github_url: editing.github_url,
        linkedin_url: editing.linkedin_url,
        portfolio_url: editing.portfolio_url,
        availability: editing.availability,
        experience_level: editing.experience_level,
      }).eq("id", user.id);
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Profile saved");
      qc.invalidateQueries({ queryKey: ["profile", user.id] });
      setForm({});
    },
    onError: (e: any) => toast.error(e.message),
  });

  const [newSkill, setNewSkill] = useState({ name: "", category: SKILL_CATEGORIES[0], type: "teach" as "teach" | "learn", level: "intermediate" as any });
  const [skillDialog, setSkillDialog] = useState(false);

  const addSkill = useMutation({
    mutationFn: async () => {
      if (!newSkill.name.trim()) throw new Error("Skill name required");
      const { error } = await supabase.from("skills").insert({ ...newSkill, user_id: user.id });
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Skill added");
      qc.invalidateQueries({ queryKey: ["my-skills", user.id] });
      setSkillDialog(false);
      setNewSkill({ name: "", category: SKILL_CATEGORIES[0], type: "teach", level: "intermediate" });
    },
    onError: (e: any) => toast.error(e.message),
  });

  const removeSkill = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("skills").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["my-skills", user.id] }),
  });

  const teachSkills = skills.filter((s: any) => s.type === "teach");
  const learnSkills = skills.filter((s: any) => s.type === "learn");

  return (
    <AppShell title="My Profile" subtitle="Manage your public profile and skills"
      action={
        <Button onClick={() => saveProfile.mutate()} disabled={saveProfile.isPending || Object.keys(form).length === 0} className="bg-brand-gradient text-primary-foreground">
          Save changes
        </Button>
      }>
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Left: Basic info */}
        <Card className="glass p-6 lg:col-span-2">
          <div className="flex items-start gap-4">
            <Avatar className="h-20 w-20 border-2 border-brand/40">
              <AvatarImage src={editing.avatar_url ?? undefined} />
              <AvatarFallback className="bg-brand-gradient text-white text-xl">
                {(editing.full_name ?? "?").slice(0, 2).toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1">
              <div className="text-sm text-muted-foreground">{user.email}</div>
              <div className="mt-1 font-display text-2xl font-bold">{editing.full_name || "Unnamed"}</div>
            </div>
          </div>

          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <Field label="Full name" value={editing.full_name} onChange={(v) => setForm({ ...form, full_name: v })} />
            <Field label="Location" value={editing.location} onChange={(v) => setForm({ ...form, location: v })} icon={MapPin} />
            <Field label="College" value={editing.college} onChange={(v) => setForm({ ...form, college: v })} icon={GraduationCap} />
            <Field label="Branch" value={editing.branch} onChange={(v) => setForm({ ...form, branch: v })} />
            <Field label="Year" value={editing.year} onChange={(v) => setForm({ ...form, year: v })} />
            <div>
              <Label>Experience level</Label>
              <Select value={editing.experience_level ?? "beginner"} onValueChange={(v) => setForm({ ...form, experience_level: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {SKILL_LEVELS.map((l) => <SelectItem key={l} value={l} className="capitalize">{l}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <Field label="GitHub" value={editing.github_url} onChange={(v) => setForm({ ...form, github_url: v })} icon={Github} />
            <Field label="LinkedIn" value={editing.linkedin_url} onChange={(v) => setForm({ ...form, linkedin_url: v })} icon={Linkedin} />
            <Field label="Portfolio" value={editing.portfolio_url} onChange={(v) => setForm({ ...form, portfolio_url: v })} icon={Globe} />
            <Field label="Availability" value={editing.availability} onChange={(v) => setForm({ ...form, availability: v })} placeholder="Weekends, evenings…" />
          </div>

          <div className="mt-4">
            <Label>Bio</Label>
            <Textarea rows={4} value={editing.bio ?? ""} onChange={(e) => setForm({ ...form, bio: e.target.value })} placeholder="Tell others what you love learning and teaching…" />
          </div>
        </Card>

        {/* Right: Skills */}
        <div className="space-y-6">
          <SkillCard title="Skills I teach" items={teachSkills} onDelete={(id) => removeSkill.mutate(id)} empty="No teaching skills yet" />
          <SkillCard title="Skills I want to learn" items={learnSkills} onDelete={(id) => removeSkill.mutate(id)} empty="No learning goals yet" />
          <Dialog open={skillDialog} onOpenChange={setSkillDialog}>
            <DialogTrigger asChild>
              <Button variant="outline" className="w-full"><Plus className="mr-2 h-4 w-4" /> Add skill</Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader><DialogTitle>Add a skill</DialogTitle></DialogHeader>
              <div className="space-y-3">
                <div>
                  <Label>Name</Label>
                  <Input value={newSkill.name} onChange={(e) => setNewSkill({ ...newSkill, name: e.target.value })} placeholder="e.g. React, TypeScript, Machine Learning" />
                </div>
                <div>
                  <Label>Category</Label>
                  <Select value={newSkill.category} onValueChange={(v: any) => setNewSkill({ ...newSkill, category: v })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {SKILL_CATEGORIES.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label>Type</Label>
                    <Select value={newSkill.type} onValueChange={(v: any) => setNewSkill({ ...newSkill, type: v })}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="teach">I can teach</SelectItem>
                        <SelectItem value="learn">I want to learn</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label>Level</Label>
                    <Select value={newSkill.level} onValueChange={(v: any) => setNewSkill({ ...newSkill, level: v })}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        {SKILL_LEVELS.map((l) => <SelectItem key={l} value={l} className="capitalize">{l}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>
              <DialogFooter>
                <Button onClick={() => addSkill.mutate()} disabled={addSkill.isPending} className="bg-brand-gradient text-primary-foreground">Add skill</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </div>
    </AppShell>
  );
}

function Field({ label, value, onChange, placeholder, icon: Icon }: {
  label: string; value: any; onChange: (v: string) => void; placeholder?: string; icon?: any;
}) {
  return (
    <div>
      <Label className="flex items-center gap-1.5">{Icon && <Icon className="h-3.5 w-3.5" />}{label}</Label>
      <Input value={value ?? ""} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} />
    </div>
  );
}

function SkillCard({ title, items, onDelete, empty }: { title: string; items: any[]; onDelete: (id: string) => void; empty: string }) {
  return (
    <Card className="glass p-5">
      <h3 className="mb-3 font-display text-sm font-semibold">{title}</h3>
      {items.length === 0 ? (
        <div className="text-xs text-muted-foreground">{empty}</div>
      ) : (
        <div className="flex flex-wrap gap-2">
          {items.map((s: any) => (
            <Badge key={s.id} variant="secondary" className="group gap-1.5 pr-1">
              {s.name}
              <button onClick={() => onDelete(s.id)} className="rounded p-0.5 opacity-60 hover:bg-destructive/20 hover:opacity-100">
                <X className="h-3 w-3" />
              </button>
            </Badge>
          ))}
        </div>
      )}
    </Card>
  );
}
