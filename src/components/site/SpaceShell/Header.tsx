import { BookOpen } from "lucide-react";
import { useStudentAuth } from "@/hooks/useStudentAuth";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { NotificationBell } from "@/components/pages/notifications/shared";
import { useHealthToasts } from "@/components/pages/health/useHealthToasts";
import { docsUrl, GlobalSearch, SpaceUserDropdown } from "./";

export function SpaceHeader({
  user,
  onDisconnectClick,
}: {
  user: ReturnType<typeof useStudentAuth>["user"];
  onDisconnectClick: () => void;
}) {
  useHealthToasts();

  return (
    <header className="flex items-center gap-3 bg-card/80 backdrop-blur border-b px-5 h-14 shrink-0">
      <SidebarTrigger />
      <div className="font-display font-semibold text-sm">Étudiant</div>

      <div className="ml-auto flex items-center gap-3">
        <GlobalSearch />
        <NotificationBell />
        <a
          href={docsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors px-2.5 py-1 rounded-md hover:bg-accent"
        >
          <BookOpen className="size-3.5" />
          <span className="hidden sm:inline">Documentation</span>
        </a>

        <SpaceUserDropdown user={user} onDisconnectClick={onDisconnectClick} />
      </div>
    </header>
  );
}
