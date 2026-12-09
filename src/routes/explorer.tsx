import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/AppShell";
import { OpeningStudy } from "@/components/chess/OpeningStudy";
import { pageHead } from "@/lib/chess/openings";
export const Route = createFileRoute("/explorer")({
  head: () =>
    pageHead(
      "Opening Explorer",
      "Explore twelve chess openings, play legal variations, and discover strategic ideas.",
    ),
  component: () => (
    <AppShell>
      <OpeningStudy />
    </AppShell>
  ),
});
