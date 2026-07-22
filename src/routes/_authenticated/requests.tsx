import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { AppShell } from "@/components/AppShell";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { toast } from "sonner";
import { Check, X, Clock } from "lucide-react";

export const Route = createFileRoute("/_authenticated/requests")({
  head: () => ({ meta: [{ title: "Requests — SkillSwap AI" }] }),
  component: RequestsPage,
});

function RequestsPage() {
  const { user } = Route.useRouteContext();
  const qc = useQueryClient();

  const { data: profiles = [] } = useQuery({
    queryKey: ["all-profiles"],
    queryFn: async () => (await supabase.from("profiles").select("id, full_name, avatar_url")).data ?? [],
  });
  const nameById = Object.fromEntries(profiles.map((p: any) => [p.id, p]));

  const { data: requests = [] } = useQuery({
    queryKey: ["all-requests", user.id],
    queryFn: async () => {
      const { data } = await supabase
        .from("requests")
        .select("*")
        .or(`from_user.eq.${user.id},to_user.eq.${user.id}`)
        .order("created_at", { ascending: false });
      return data ?? [];
    },
  });

  const updateStatus = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: "accepted" | "rejected" | "cancelled" | "completed" }) => {
      const { error } = await supabase.from("requests").update({ status }).eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Updated");
      qc.invalidateQueries({ queryKey: ["all-requests"] });
      qc.invalidateQueries({ queryKey: ["my-requests"] });
    },
    onError: (e: any) => toast.error(e.message),
  });

  const incoming = requests.filter((r: any) => r.to_user === user.id);
  const outgoing = requests.filter((r: any) => r.from_user === user.id);

  const renderList = (list: any[], isIncoming: boolean) => (
    list.length === 0 ? (
      <Card className="glass p-8 text-center text-sm text-muted-foreground">Nothing here yet.</Card>
    ) : (
      <div className="space-y-3">
        {list.map((r) => {
          const other = nameById[isIncoming ? r.from_user : r.to_user];
          return (
            <Card key={r.id} className="glass p-4">
              <div className="flex flex-wrap items-start gap-4">
                <div className="min-w-0 flex-1">
                  <div className="text-sm text-muted-foreground">
                    {isIncoming ? "From" : "To"} <span className="font-medium text-foreground">{other?.full_name ?? "Someone"}</span>
                  </div>
                  <div className="mt-1 font-medium">Wants: {r.skill_wanted}</div>
                  {r.skill_offered && <div className="text-sm text-muted-foreground">Offers: {r.skill_offered}</div>}
                  {r.message && <p className="mt-2 text-sm">{r.message}</p>}
                  <div className="mt-2 text-xs text-muted-foreground">{new Date(r.created_at).toLocaleString()}</div>
                </div>
                <div className="flex flex-col items-end gap-2">
                  <Badge variant={r.status === "pending" ? "default" : r.status === "accepted" ? "secondary" : "outline"} className="capitalize">
                    {r.status === "pending" && <Clock className="mr-1 h-3 w-3" />}
                    {r.status}
                  </Badge>
                  {isIncoming && r.status === "pending" && (
                    <div className="flex gap-1">
                      <Button size="sm" onClick={() => updateStatus.mutate({ id: r.id, status: "accepted" })} className="bg-brand-gradient text-primary-foreground">
                        <Check className="mr-1 h-3 w-3" /> Accept
                      </Button>
                      <Button size="sm" variant="outline" onClick={() => updateStatus.mutate({ id: r.id, status: "rejected" })}>
                        <X className="h-3 w-3" />
                      </Button>
                    </div>
                  )}
                  {!isIncoming && r.status === "pending" && (
                    <Button size="sm" variant="outline" onClick={() => updateStatus.mutate({ id: r.id, status: "cancelled" })}>
                      Cancel
                    </Button>
                  )}
                </div>
              </div>
            </Card>
          );
        })}
      </div>
    )
  );

  return (
    <AppShell title="Learning Requests" subtitle="Manage incoming and outgoing skill exchanges">
      <Tabs defaultValue="incoming">
        <TabsList>
          <TabsTrigger value="incoming">Incoming ({incoming.length})</TabsTrigger>
          <TabsTrigger value="outgoing">Outgoing ({outgoing.length})</TabsTrigger>
        </TabsList>
        <TabsContent value="incoming" className="mt-4">{renderList(incoming, true)}</TabsContent>
        <TabsContent value="outgoing" className="mt-4">{renderList(outgoing, false)}</TabsContent>
      </Tabs>
    </AppShell>
  );
}
