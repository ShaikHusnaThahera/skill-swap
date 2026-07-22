import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/AppShell";
import { Card } from "@/components/ui/card";
import { MessageSquare } from "lucide-react";

export const Route = createFileRoute("/_authenticated/messages")({
  head: () => ({ meta: [{ title: "Messages — SkillSwap AI" }] }),
  component: MessagesPage,
});

function MessagesPage() {
  return (
    <AppShell title="Messages" subtitle="Chat with your learning partners">
      <Card className="glass grid place-items-center p-16 text-center">
        <div className="mb-4 grid h-16 w-16 place-items-center rounded-2xl bg-brand-gradient glow">
          <MessageSquare className="h-8 w-8 text-white" />
        </div>
        <h2 className="font-display text-xl font-bold">Real-time chat is coming soon</h2>
        <p className="mt-2 max-w-md text-sm text-muted-foreground">
          We're building a beautiful real-time chat with typing indicators, read receipts, and file sharing.
          For now, use the meeting link on your sessions to connect.
        </p>
      </Card>
    </AppShell>
  );
}
