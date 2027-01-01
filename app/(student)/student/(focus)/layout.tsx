import { redirect } from "next/navigation";
import { isUmdahWeek } from "@/lib/celebration";
import { getStudentSession } from "@/lib/get-student-session";

// Full-screen student pages without the sidebar: the note editor and the study view.
export default async function StudentFocusLayout({ children }: { children: React.ReactNode }) {
  if (!(await getStudentSession())) redirect("/student/login");
  return <div data-celebration={isUmdahWeek(new Date()) ? "umdah" : undefined}>{children}</div>;
}
