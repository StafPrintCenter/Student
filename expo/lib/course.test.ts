import { expect, test } from "bun:test";

import { lessonAfter, lessonHref, nextLesson } from "./course";

const l = (uuid: string, completed: boolean, kind = "video") => ({ uuid, completed, kind }) as never;
const training = {
  modules: [
    { title: "M1", lessons: [l("a", true), l("b", true)] },
    { title: "M2", lessons: [l("c", false), l("d", false, "quiz")] },
  ],
} as never;

test("on reprend à la première leçon non terminée", () => {
  const next = nextLesson(training);
  expect(next?.lesson.uuid).toBe("c");
  expect(next?.moduleIndex).toBe(1);
  expect(next?.lessonIndex).toBe(0);
});

test("la leçon suivante traverse les modules, et un quiz ouvre l'écran quiz", () => {
  expect(lessonAfter(training, "b")?.lesson.uuid).toBe("c");
  expect(lessonAfter(training, "d")).toBeNull();
  expect(lessonHref("t", { uuid: "d", kind: "quiz" })).toBe("/quiz/t/d");
  expect(lessonHref("t", { uuid: "c", kind: "video" })).toBe("/lecon/t/c");
});
