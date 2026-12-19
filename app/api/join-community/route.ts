import { NextResponse } from "next/server";
import { validateEmail, validateName, validatePhone } from "@/lib/admin/student-validation";
import { insertLead } from "@/lib/supabase";

const SHORT_MAX = 120;
const MESSAGE_MAX = 1000;

const text = (value: unknown, max: number) => (typeof value === "string" ? value.trim().slice(0, max) : "");
const fail = (error: string) => NextResponse.json({ ok: false, error }, { status: 400 });

// Public endpoint: enrolment in a free course. Stored as a lead for the admin dashboard.
export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body) return fail("Invalid request");

  // Honeypot — real users never see or fill this field. Pretend success.
  if (text(body.website, SHORT_MAX)) return NextResponse.json({ ok: true });

  const name = validateName(body.name);
  if (!name.ok) return fail(name.error);
  const phone = validatePhone(body.phone);
  if (!phone.ok) return fail(phone.error);
  const email = validateEmail(body.email);
  if (!email.ok) return fail(email.error);

  const age = Number(body.age);
  if (!Number.isInteger(age) || age < 3 || age > 120) return fail("Enter an age between 3 and 120");

  const country = text(body.country, SHORT_MAX);
  if (!country) return fail("Tell us which country you're in");
  const courseTitle = text(body.courseTitle, SHORT_MAX);
  if (!courseTitle) return fail("Choose a course");

  try {
    await insertLead({
      source: "free_course",
      name: name.value,
      phone: phone.value,
      email: email.value,
      details: {
        course: courseTitle,
        enrolling_for: body.enrollingFor === "my_child" ? "My child" : "Myself",
        age: String(age),
        country,
        message: text(body.message, MESSAGE_MAX),
      },
    });
  } catch (error) {
    console.error("Failed to save course enrolment:", error);
    return NextResponse.json({ ok: false, error: "Couldn't save your details — please try again" }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
