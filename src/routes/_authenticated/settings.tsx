import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { AppShell } from "@/components/AppShell";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { supabase } from "@/integrations/supabase/client";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/settings")({
  head: () => ({ meta: [{ title: "Settings — SkillSwap AI" }] }),
  component: SettingsPage,
});

function SettingsPage() {
  const { user } = Route.useRouteContext();
  const navigate = useNavigate();
  const qc = useQueryClient();

  async function signOut() {
    await qc.cancelQueries();
    qc.clear();
    await supabase.auth.signOut();
    navigate({ to: "/auth", replace: true });
  }

  return (
    <AppShell title="Settings">
      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="glass p-6">
          <h2 className="mb-4 font-display text-lg font-semibold">Account</h2>
          <div className="space-y-3 text-sm">
            <div className="flex justify-between"><span className="text-muted-foreground">Email</span><span>{user.email}</span></div>
            <div className="flex justify-between"><span className="text-muted-foreground">User ID</span><span className="truncate max-w-[200px] font-mono text-xs">{user.id}</span></div>
          </div>
          <Button onClick={signOut} variant="destructive" className="mt-4">Sign out</Button>
        </Card>

        <Card className="glass p-6">
          <h2 className="mb-4 font-display text-lg font-semibold">Notifications</h2>
          <div className="space-y-4">
            {["Learning requests", "Session reminders", "New messages", "Weekly digest"].map((n) => (
              <div key={n} className="flex items-center justify-between">
                <Label>{n}</Label>
                <Switch defaultChecked />
              </div>
            ))}
          </div>
        </Card>
      </div>
    </AppShell>
  );
}
