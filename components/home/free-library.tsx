"use client";

import { lazy, Suspense } from "react";
import { JourneySkeleton, StageSkeleton } from "./course-skeletons";

// each layout is its own chunk; the server still renders both, so the courses stay in the page's HTML
const CourseJourney = lazy(() => import("./course-journey").then((m) => ({ default: m.CourseJourney })));
const CourseStage = lazy(() => import("./course-stage").then((m) => ({ default: m.CourseStage })));

export interface FreeItem {
  slug: string;
  title: string;
  subject: string;
  ar: string;
  by: string;
  desc: string;
  schedule: string;
  duration: string;
  live: boolean;
  image: string | null;
}

/** The free courses, each shown as the scene from its own page: swiped on phones, opened out side by side on wide screens. */
export function FreeLibrary({ items }: { items: FreeItem[] }) {
  return (
    <>
      <Suspense fallback={<JourneySkeleton />}>
        <CourseJourney items={items} />
      </Suspense>
      <Suspense fallback={<StageSkeleton />}>
        <CourseStage items={items} />
      </Suspense>
    </>
  );
}
