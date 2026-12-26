import { AppShell } from "@/components/app-shell";
import { PublicHome } from "@/components/public-home";

export default function HomePage() {
  return (
    <AppShell variant="public">
      <PublicHome />
    </AppShell>
  );
}
