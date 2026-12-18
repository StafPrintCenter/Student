import { useState } from "react";
import { toast } from "sonner";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import {
  LessonHeader,
  LessonBody,
  LessonNavigation,
  LessonProgressInfo,
  LessonError,
  LessonLockedNotice,
  LessonSkeleton,
  isFilePreviewOpen,
  isInsideFilePreview,
  ChaptersList,
} from "@/components/pages/trainings/detail/mine/content/lesson";
import type { APILessonLink, LessonProgressPayload } from "@/data/lesson";
import { useLessonDetail, useMarkLessonProgress } from "@/stores/useLessonStore";

interface LessonDialogProps {
  lesson: { id: string; title: string };
  onClose: () => void;
}

export function LessonDialog({ lesson, onClose }: LessonDialogProps) {
  const [current, setCurrent] = useState<APILessonLink>({ id: lesson.id, title: lesson.title });
  const { lesson: detail, isLoading, isError, refetch } = useLessonDetail(current.id);
  const progressMutation = useMarkLessonProgress();

  const reportProgress = (payload: LessonProgressPayload) => {
    progressMutation.mutate(
      { lessonId: current.id, payload },
      {
        onSuccess: (result) =>
          toast.success(
            result.status === "completed"
              ? "Leçon marquée comme terminée."
              : "Progression enregistrée.",
          ),
        onError: (err) =>
          toast.error(err instanceof Error ? err.message : "Erreur lors de l'enregistrement"),
      },
    );
  };

  // La progression n'est suivie que si le backend l'autorise et que la leçon n'est pas déjà terminée
  const canTrack = !!detail && detail.canMarkProgress && !detail.progress.isCompleted;

  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent
        className="flex max-h-[85vh] w-[calc(100%-2rem)] max-w-2xl flex-col overflow-hidden p-0"
        // L'aperçu de fichier est monté hors du dialogue (portail) : ses clics et son focus ne doivent pas le fermer
        onInteractOutside={(e) => {
          if (isInsideFilePreview(e.target)) e.preventDefault();
        }}
        // Échap ferme l'aperçu d'abord, puis le dialogue à la frappe suivante
        onEscapeKeyDown={(e) => {
          if (isFilePreviewOpen()) e.preventDefault();
        }}
      >
        <div className="min-h-0 flex-1 overflow-y-auto p-6">
          <LessonHeader title={detail?.title ?? current.title} lesson={detail} />

          {isLoading ? (
            <LessonSkeleton />
          ) : isError || !detail ? (
            <LessonError onRetry={() => refetch()} />
          ) : detail.contentLocked ? (
            <LessonLockedNotice onClose={onClose} />
          ) : (
            <div className="space-y-4">
              <LessonProgressInfo lesson={detail} />
              <LessonBody
                key={detail.id}
                lesson={detail}
                onReportProgress={canTrack ? reportProgress : undefined}
                isReporting={progressMutation.isPending}
              />
              <ChaptersList chapters={detail.chapters} />
            </div>
          )}
        </div>

        <LessonNavigation
          previous={detail?.previousLesson ?? null}
          next={detail?.progress.isCompleted ? detail.nextLesson : null}
          nextLocked={!!detail?.nextLesson && !detail.progress.isCompleted}
          onNavigate={setCurrent}
          onClose={onClose}
        />
      </DialogContent>
    </Dialog>
  );
}
