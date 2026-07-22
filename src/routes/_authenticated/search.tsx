import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState, useMemo } from "react";
import { supabase } from "@/integrations/supabase/client";
import { AppShell } from "@/components/AppShell";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Search as SearchIcon, GraduationCap, MapPin } from "lucide-react";

export const Route = createFileRoute("/_authenticated/search")({
  head: () => ({ meta: [{ title: "Discover — SkillSwap AI" }] }),
  component: SearchPage,
});

function SearchPage() {
  const [q, setQ] = useState("");

  const { data: profiles = [], isLoading } = useQuery({
    queryKey: ["all-profiles-with-skills"],
    queryFn: async () => {
      const { data: profs } = await supabase.from("profiles").select("*").limit(50);
      const { data: allSkills } = await supabase.from("skills").select("*");
      const byUser: Record<string, any[]> = {};
      (allSkills ?? []).forEach((s: any) => { (byUser[s.user_id] ||= []).push(s); });
      return (profs ?? []).map((p: any) => ({ ...p, skills: byUser[p.id] ?? [] }));
    },
  });

  const { user } = Route.useRouteContext();
  const filtered = useMemo(() => {
    const query = q.trim().toLowerCase();
    return profiles
      .filter((p: any) => p.id !== user.id)
      .filter((p: any) => {
        if (!query) return true;
        return (
          p.full_name?.toLowerCase().includes(query) ||
          p.college?.toLowerCase().includes(query) ||
          p.branch?.toLowerCase().includes(query) ||
          p.skills?.some((s: any) => s.name.toLowerCase().includes(query))
        );
      });
  }, [profiles, q, user.id]);

  return (
    <AppShell title="Discover" subtitle="Find peers to learn from and teach">
      <Card className="glass mb-6 p-4">
        <div className="relative">
          <SearchIcon className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search by name, skill, college, or branch…"
            className="pl-10"
          />
        </div>
      </Card>

      {isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="glass h-48 animate-pulse rounded-xl" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <Card className="glass p-12 text-center text-muted-foreground">
          No students match your search yet.
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((p: any) => (
            <Card key={p.id} className="glass group p-5 transition-all hover:-translate-y-1 hover:border-brand/40">
              <div className="flex items-start gap-3">
                <Avatar className="h-12 w-12">
                  <AvatarImage src={p.avatar_url ?? undefined} />
                  <AvatarFallback className="bg-brand-gradient text-white">
                    {(p.full_name ?? "?").slice(0, 2).toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <div className="min-w-0 flex-1">
                  <div className="truncate font-display font-semibold">{p.full_name || "Unnamed"}</div>
                  {p.college && (
                    <div className="flex items-center gap-1 truncate text-xs text-muted-foreground">
                      <GraduationCap className="h-3 w-3" /> {p.college}
                    </div>
                  )}
                  {p.location && (
                    <div className="flex items-center gap-1 truncate text-xs text-muted-foreground">
                      <MapPin className="h-3 w-3" /> {p.location}
                    </div>
                  )}
                </div>
              </div>
              {p.bio && <p className="mt-3 line-clamp-2 text-sm text-muted-foreground">{p.bio}</p>}
              <div className="mt-3">
                <div className="text-[11px] uppercase tracking-wider text-muted-foreground">Teaches</div>
                <div className="mt-1 flex flex-wrap gap-1">
                  {(p.skills ?? []).filter((s: any) => s.type === "teach").slice(0, 4).map((s: any) => (
                    <Badge key={s.id} variant="secondary" className="text-xs">{s.name}</Badge>
                  ))}
                  {(p.skills ?? []).filter((s: any) => s.type === "teach").length === 0 && (
                    <span className="text-xs text-muted-foreground">—</span>
                  )}
                </div>
              </div>
              <Button asChild variant="outline" size="sm" className="mt-4 w-full">
                <Link to="/u/$id" params={{ id: p.id }}>View profile</Link>
              </Button>
            </Card>
          ))}
        </div>
      )}
    </AppShell>
  );
}
