import { queryOptions } from "@tanstack/react-query";

import {
  calendarApi,
  certificateApi,
  dashboardApi,
  documentApi,
  learningApi,
  notificationApi,
  paymentApi,
  progressApi,
  studyApi,
  trainingApi,
} from "./api";

export const q = {
  dashboard: queryOptions({ queryKey: ["dashboard"], queryFn: dashboardApi.snapshot }),
  trainings: queryOptions({ queryKey: ["trainings"], queryFn: () => trainingApi.list() }),
  training: (id: string) => queryOptions({ queryKey: ["training", id], queryFn: () => trainingApi.detail(id) }),
  enrollments: queryOptions({ queryKey: ["enrollments"], queryFn: trainingApi.myEnrollments }),
  calendar: queryOptions({ queryKey: ["calendar"], queryFn: calendarApi.list }),
  paymentSummary: queryOptions({ queryKey: ["payments", "summary"], queryFn: paymentApi.summary }),
  payments: queryOptions({ queryKey: ["payments", "list"], queryFn: paymentApi.list }),
  progress: queryOptions({ queryKey: ["progress"], queryFn: progressApi.overview }),
  study: queryOptions({ queryKey: ["study"], queryFn: studyApi.stats }),
  certificates: queryOptions({ queryKey: ["certificates"], queryFn: certificateApi.list }),
  notifications: queryOptions({ queryKey: ["notifications"], queryFn: notificationApi.list }),
  documents: queryOptions({ queryKey: ["documents"], queryFn: () => documentApi.list() }),
  attempts: (lessonId: string) =>
    queryOptions({ queryKey: ["attempts", lessonId], queryFn: () => learningApi.attempts(lessonId) }),
};
