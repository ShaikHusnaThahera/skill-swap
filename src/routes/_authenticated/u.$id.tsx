import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { AppShell } from "@/components/AppShell";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { toast } from "sonner";
import { ArrowLeft, GraduationCap, MapPin, Github, Linkedin, Globe, Star } from "lucide-react";

export const Route = createFileRoute("/_authenticated/u/$id")({
  head: () => ({ meta: [{ title: "Profile — SkillSwap AI" }] }),
  component: UserProfilePage,
});

function UserProfilePage() {
  const { id } = Route.useParams();
  const { user } = Route.useRouteContext();
  const qc = useQueryClient();

  const { data: profile } = useQuery({
    queryKey: ["profile", id],
    queryFn: async () => {
      const { data } = await supabase.from("profiles").select("*").eq("id", id).maybeSingle();
      return data;
    },
  });

  const { data: userSkills = [] } = useQuery({
    queryKey: ["skills", id],
    queryFn: async () => (await supabase.from("skills").select("*").eq("user_id", id)).data ?? [],
  });

  const { data: reviews = [] } = useQuery({
    queryKey: ["reviews", id],
    queryFn: async () => {
      const { data } = await supabase.from("reviews").select("*").eq("reviewee_id", id);
      return data ?? [];
    },
  });

  const avgRating = reviews.length ? reviews.reduce((s: number, r: any) => s + r.rating, 0) / reviews.length : 0;

  const [open, setOpen] = useState(false);
  const [wanted, setWanted] = useState("");
  const [offered, setOffered] = useState("");
  const [message, setMessage] = useState("");

  const sendRequest = useMutation({
    mutationFn: async () => {
      if (!wanted.trim()) throw new Error("Pick a skill you want to learn");
      const { error } = await supabase.from("requests").insert({
        from_user: user.id, to_user: id, skill_wanted: wanted, skill_offered: offered, message,
      });
      if (error) throw error;
      // Create notification
      await supabase.from("notifications").insert({
        user_id: id, type: "request", title: "New learning request",
        message: `Someone wants to learn ${wanted} from you`, link: "/requests",
      });
    },
    onSuccess: () => {
      toast.success("Request sent!");
      qc.invalidateQueries({ queryKey: ["my-requests"] });
      setOpen(false); setWanted(""); setOffered(""); setMessage("");
    },
    onError: (e: any) => toast.error(e.message),
  });

  if (!profile) return <AppShell title="Profile"><div className="text-muted-foreground">Loading…</div></AppShell>;

  const teach = userSkills.filter((s: any) => s.type === "teach");
  const learn = userSkills.filter((s: any) => s.type === "learn");
  const isMe = id === user.id;

  return (
    <AppShell title={profile.full_name || "Profile"}>
      <div className="mb-4">
        <Button asChild variant="ghost" size="sm"><Link to="/search"><ArrowLeft className="mr-1 h-4 w-4" /> Back</Link></Button>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="glass p-6 lg:col-span-2">
          <div className="flex items-start gap-4">
            <Avatar className="h-24 w-24 border-2 border-brand/40">
              <AvatarImage src={profile.avatar_url ?? undefined} />
              <AvatarFallback className="bg-brand-gradient text-white text-2xl">
                {(profile.full_name ?? "?").slice(0, 2).toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <div className="min-w-0 flex-1">
              <h2 className="font-display text-2xl font-bold">{profile.full_name}</h2>
              <div className="mt-1 flex flex-wrap gap-3 text-sm text-muted-foreground">
                {profile.college && <span className="flex items-center gap-1"><GraduationCap className="h-3.5 w-3.5" /> {profile.college}</span>}
                {profile.location && <span className="flex items-center gap-1"><MapPin className="h-3.5 w-3.5" /> {profile.location}</span>}
                {avgRating > 0 && <span className="flex items-center gap-1"><Star className="h-3.5 w-3.5 fill-brand text-brand" /> {avgRating.toFixed(1)} ({reviews.length})</span>}
              </div>
              {profile.bio && <p className="mt-3 text-sm">{profile.bio}</p>}
              <div className="mt-3 flex gap-2">
                {profile.github_url && <a href={profile.github_url} target="_blank" rel="noopener noreferrer" className="text-muted-foreground hover:text-foreground"><Github className="h-4 w-4" /></a>}
                {profile.linkedin_url && <a href={profile.linkedin_url} target="_blank" rel="noopener noreferrer" className="text-muted-foreground hover:text-foreground"><Linkedin className="h-4 w-4" /></a>}
                {profile.portfolio_url && <a href={profile.portfolio_url} target="_blank" rel="noopener noreferrer" className="text-muted-foreground hover:text-foreground"><Globe className="h-4 w-4" /></a>}
              </div>
            </div>
          </div>

          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <div>
              <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Teaches</div>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {teach.length === 0 && <span className="text-sm text-muted-foreground">—</span>}
                {teach.map((s: any) => <Badge key={s.id} variant="secondary">{s.name}</Badge>)}
              </div>
            </div>
            <div>
              <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Learning</div>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {learn.length === 0 && <span className="text-sm text-muted-foreground">—</span>}
                {learn.map((s: any) => <Badge key={s.id} variant="outline">{s.name}</Badge>)}
              </div>
            </div>
          </div>
        </Card>

        <Card className="glass p-6">
          <h3 className="mb-3 font-display font-semibold">Connect</h3>
          {isMe ? (
            <div className="text-sm text-muted-foreground">This is your profile.</div>
          ) : (
            <Dialog open={open} onOpenChange={setOpen}>
              <DialogTrigger asChild>
                <Button className="w-full bg-brand-gradient text-primary-foreground">Send learning request</Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader><DialogTitle>Request to learn</DialogTitle></DialogHeader>
                <div className="space-y-3">
                  <div>
                    <Label>Skill you want to learn</Label>
                    <Input value={wanted} onChange={(e) => setWanted(e.target.value)} placeholder="e.g. React" />
                  </div>
                  <div>
                    <Label>Skill you can teach in exchange</Label>
                    <Input value={offered} onChange={(e) => setOffered(e.target.value)} placeholder="e.g. Python" />
                  </div>
                  <div>
                    <Label>Message</Label>
                    <Textarea rows={3} value={message} onChange={(e) => setMessage(e.target.value)} placeholder="Say hi…" />
                  </div>
                </div>
                <DialogFooter>
                  <Button onClick={() => sendRequest.mutate()} disabled={sendRequest.isPending} className="bg-brand-gradient text-primary-foreground">
                    Send request
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          )}

          <div className="mt-6">
            <h4 className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Recent reviews</h4>
            {reviews.length === 0 ? (
              <div className="text-sm text-muted-foreground">No reviews yet</div>
            ) : (
              <div className="space-y-2">
                {reviews.slice(0, 3).map((r: any) => (
                  <div key={r.id} className="rounded-lg border p-3 text-sm">
                    <div className="flex gap-0.5">{[...Array(r.rating)].map((_, i) => <Star key={i} className="h-3 w-3 fill-brand text-brand" />)}</div>
                    {r.comment && <p className="mt-1 text-muted-foreground">{r.comment}</p>}
                  </div>
                ))}
              </div>
            )}
          </div>
        </Card>
      </div>
    </AppShell>
  );
}
