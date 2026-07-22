import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { AppShell } from "@/components/AppShell";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Users, Calendar, Trophy, Flame, TrendingUp, BookOpen, ArrowRight, Sparkles,
} from "lucide-react";
import { Progress } from "@/components/ui/progress";
import { TRENDING_SKILLS } from "@/lib/constants";

export const Route = createFileRoute("/_authenticated/dashboard")({
  head: () => ({ meta: [{ title: "Dashboard — SkillSwap AI" }] }),
  component: Dashboard,
});

function Dashboard() {
  const { user } = Route.useRouteContext();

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
      const { data } = await supabase.from("skills").select("*").eq("user_id", user.id);
      return data ?? [];
    },
  });

  const { data: requests = [] } = useQuery({
    queryKey: ["my-requests", user.id],
    queryFn: async () => {
      const { data } = await supabase
        .from("requests")
        .select("*")
        .or(`from_user.eq.${user.id},to_user.eq.${user.id}`)
        .order("created_at", { ascending: false })
        .limit(5);
      return data ?? [];
    },
  });

  const { data: sessions = [] } = useQuery({
    queryKey: ["my-sessions", user.id],
    queryFn: async () => {
      const { data } = await supabase
        .from("sessions")
        .select("*")
        .or(`mentor_id.eq.${user.id},learner_id.eq.${user.id}`)
        .eq("status", "scheduled")
        .order("scheduled_at", { ascending: true })
        .limit(5);
      return data ?? [];
    },
  });

  const teachCount = skills.filter((s: any) => s.type === "teach").length;
  const learnCount = skills.filter((s: any) => s.type === "learn").length;
  const pendingRequests = requests.filter((r: any) => r.status === "pending" && r.to_user === user.id).length;

  const profileCompletion = profile
    ? ([profile.full_name, profile.college, profile.branch, profile.bio, profile.avatar_url, skills.length > 0]
        .filter(Boolean).length / 6) * 100
    : 0;

  const stats = [
    { label: "Skills you teach", value: teachCount, icon: BookOpen, color: "from-violet-500 to-fuchsia-500" },
    { label: "Skills you want", value: learnCount, icon: TrendingUp, color: "from-sky-500 to-cyan-500" },
    { label: "Pending requests", value: pendingRequests, icon: Users, color: "from-emerald-500 to-teal-500" },
    { label: "XP points", value: profile?.xp_points ?? 0, icon: Trophy, color: "from-amber-500 to-orange-500" },
  ];

  return (
    <AppShell title={`Welcome back, ${profile?.full_name?.split(" ")[0] ?? "learner"} 👋`} subtitle="Here's what's happening today">
      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((s) => (
          <Card key={s.label} className="glass overflow-hidden p-5">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-sm text-muted-foreground">{s.label}</div>
                <div className="mt-2 font-display text-3xl font-bold">{s.value}</div>
              </div>
              <div className={`grid h-11 w-11 place-items-center rounded-xl bg-gradient-to-br ${s.color}`}>
                <s.icon className="h-5 w-5 text-white" />
              </div>
            </div>
          </Card>
        ))}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        {/* Left column */}
        <div className="space-y-6 lg:col-span-2">
          {/* Upcoming sessions */}
          <Card className="glass p-6">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-display text-lg font-semibold">Upcoming sessions</h2>
              <Button asChild variant="ghost" size="sm">
                <Link to="/sessions">View all <ArrowRight className="ml-1 h-3 w-3" /></Link>
              </Button>
            </div>
            {sessions.length === 0 ? (
              <div className="rounded-xl border border-dashed p-8 text-center text-sm text-muted-foreground">
                No sessions scheduled. <Link to="/search" className="text-brand hover:underline">Find a mentor</Link>
              </div>
            ) : (
              <div className="space-y-3">
                {sessions.map((s: any) => (
                  <div key={s.id} className="flex items-center gap-4 rounded-xl border p-4">
                    <div className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-brand-gradient">
                      <Calendar className="h-5 w-5 text-white" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="truncate font-medium">{s.title}</div>
                      <div className="text-xs text-muted-foreground">
                        {new Date(s.scheduled_at).toLocaleString()} · {s.duration_min} min
                      </div>
                    </div>
                    <Badge variant="secondary">{s.mentor_id === user.id ? "Teaching" : "Learning"}</Badge>
                  </div>
                ))}
              </div>
            )}
          </Card>

          {/* Recent requests */}
          <Card className="glass p-6">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-display text-lg font-semibold">Recent activity</h2>
              <Button asChild variant="ghost" size="sm">
                <Link to="/requests">View all <ArrowRight className="ml-1 h-3 w-3" /></Link>
              </Button>
            </div>
            {requests.length === 0 ? (
              <div className="rounded-xl border border-dashed p-8 text-center text-sm text-muted-foreground">
                No requests yet.
              </div>
            ) : (
              <div className="space-y-2">
                {requests.map((r: any) => (
                  <div key={r.id} className="flex items-center justify-between rounded-lg border p-3 text-sm">
                    <div>
                      <div className="font-medium">
                        {r.from_user === user.id ? "You requested" : "New request"}: {r.skill_wanted}
                      </div>
                      <div className="text-xs text-muted-foreground">{new Date(r.created_at).toLocaleDateString()}</div>
                    </div>
                    <Badge variant={r.status === "pending" ? "default" : r.status === "accepted" ? "secondary" : "outline"}>
                      {r.status}
                    </Badge>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>

        {/* Right column */}
        <div className="space-y-6">
          {/* Profile completion */}
          <Card className="glass p-6">
            <h2 className="mb-3 font-display text-lg font-semibold">Profile completion</h2>
            <div className="text-brand-gradient font-display text-4xl font-bold">{Math.round(profileCompletion)}%</div>
            <Progress value={profileCompletion} className="mt-3" />
            <Button asChild variant="outline" className="mt-4 w-full">
              <Link to="/profile">Complete profile</Link>
            </Button>
          </Card>

          {/* Streak */}
          <Card className="glass p-6">
            <div className="flex items-center gap-3">
              <div className="grid h-11 w-11 place-items-center rounded-xl bg-gradient-to-br from-orange-500 to-red-500">
                <Flame className="h-5 w-5 text-white" />
              </div>
              <div>
                <div className="text-sm text-muted-foreground">Learning streak</div>
                <div className="font-display text-2xl font-bold">{profile?.streak_days ?? 0} days</div>
              </div>
            </div>
          </Card>

          {/* Trending skills */}
          <Card className="glass p-6">
            <div className="mb-3 flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-brand" />
              <h2 className="font-display text-lg font-semibold">Trending</h2>
            </div>
            <div className="flex flex-wrap gap-2">
              {TRENDING_SKILLS.map((s) => (
                <Badge key={s} variant="secondary" className="cursor-default">{s}</Badge>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </AppShell>
  );
}
