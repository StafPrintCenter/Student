import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { APILessonLink } from "@/data/lesson";

interface LessonNavigationProps {
  previous: APILessonLink | null;
  next: APILessonLink | null;
  nextLocked?: boolean;
  onNavigate: (lesson: APILessonLink) => void;
  onClose: () => void;
}

export function LessonNavigation({
  previous,
  next,
  nextLocked = false,
  onNavigate,
  onClose,
}: LessonNavigationProps) {
  return (
    <div className="z-10 shrink-0 border-t bg-background px-6 py-3 flex items-center justify-between gap-2">
      <Button
        variant="ghost"
        size="sm"
        className="disabled:pointer-events-auto disabled:cursor-not-allowed"
        disabled={!previous}
        title={previous?.title}
        onClick={() => previous && onNavigate(previous)}
      >
        <ChevronLeft className="mr-1 h-4 w-4" /> Précédente
      </Button>
      <Button variant="outline" size="sm" onClick={onClose}>
        Fermer
      </Button>
      <Button
        variant="ghost"
        size="sm"
        className="disabled:pointer-events-auto disabled:cursor-not-allowed"
        disabled={!next}
        title={
          next?.title ??
          (nextLocked ? "Terminez cette leçon pour accéder à la suivante." : undefined)
        }
        onClick={() => next && onNavigate(next)}
      >
        Suivante <ChevronRight className="ml-1 h-4 w-4" />
      </Button>
    </div>
  );
}
