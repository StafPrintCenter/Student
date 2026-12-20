// Le parcours d'une formation, à plat : où en est l'apprenant et où aller ensuite.
import type { Lesson, Training } from "./api/types";

export interface LessonRef {
  lesson: Lesson;
  moduleIndex: number;
  lessonIndex: number;
  moduleTitle: string;
}

export function flatten(training: Pick<Training, "modules">): LessonRef[] {
  return training.modules.flatMap((m, moduleIndex) =>
    m.lessons.map((lesson, lessonIndex) => ({ lesson, moduleIndex, lessonIndex, moduleTitle: m.title })),
  );
}

/** La première leçon pas encore terminée ; rien quand tout est fait. */
export function nextLesson(training: Pick<Training, "modules">): LessonRef | null {
  return flatten(training).find((r) => !r.lesson.completed) ?? null;
}

/** La leçon qui suit `lessonUuid` dans l'ordre du parcours. */
export function lessonAfter(training: Pick<Training, "modules">, lessonUuid: string): LessonRef | null {
  const all = flatten(training);
  const i = all.findIndex((r) => r.lesson.uuid === lessonUuid);
  return i >= 0 ? (all[i + 1] ?? null) : null;
}

export const isQuestionnaire = (lesson: Pick<Lesson, "kind">) => lesson.kind === "quiz" || lesson.kind === "exercise";

export function lessonHref(trainingUuid: string, lesson: Pick<Lesson, "uuid" | "kind">) {
  return `/${isQuestionnaire(lesson) ? "quiz" : "lecon"}/${trainingUuid}/${lesson.uuid}` as const;
}

export const kindLabel: Record<Lesson["kind"], string> = {
  video: "Vidéo",
  reading: "Lecture",
  quiz: "Quiz",
  exercise: "Exercice",
  assignment: "Devoir",
  project: "Projet",
};
