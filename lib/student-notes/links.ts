/** The study view: a lecture on one side, notes on the other. */
export function studyHref(courseId: number, lessonPosition: number, seconds?: number): string {
  return `/student/courses/${courseId}/study?lesson=${lessonPosition}${seconds ? `&t=${Math.floor(seconds)}` : ""}`;
}
