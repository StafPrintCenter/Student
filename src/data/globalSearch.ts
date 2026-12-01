export type StudentGlobalSearchType =
  "training" | "module" | "lesson" | "submission" | "session" | "community_post";

export interface APIStudentGlobalSearchResult {
  type: StudentGlobalSearchType;
  label: string;
  id: string;
  title: string;
  description: string;
  href: string;
}
