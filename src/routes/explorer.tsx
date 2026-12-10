import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/AppShell";
import { OpeningStudy } from "@/components/chess/OpeningStudy";
import { pageHead } from "@/lib/chess/openings";
export const Route = createFileRoute("/explorer")({
  head: () =>
    pageHead(
      "Opening Explorer",
      "Explore every named chess opening, from the Catalan to the Sicilian, play any move, and see how it rates.",
    ),
  component: () => (
    <AppShell>
      <OpeningStudy />
    </AppShell>
  ),
});
