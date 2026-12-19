"use client";

import { useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { WHATSAPP_COMMUNITY_URL } from "@/lib/config";
import type { JoinCommunityFormState } from "@/lib/types";

interface JoinCommunityDialogProps {
  courseTitle: string;
  children: React.ReactNode;
}

type EnrolForm = Omit<JoinCommunityFormState, "courseTitle">;

const fieldClasses =
  "w-full rounded-xl border-[1.5px] border-border-strong bg-surface px-[15px] text-[16px] font-normal text-ink transition-colors focus:border-primary focus:shadow-[0_0_0_4px_rgba(17,130,163,0.16)] focus:outline-none sm:text-[14px]";
const inputClasses = `${fieldClasses} h-11`;
const labelClasses = "flex flex-col gap-[6px] text-[13px] font-bold text-ink";
const titleClasses = "pr-9 text-[24px] leading-[1.2]";

const emptyForm: EnrolForm = {
  enrollingFor: "myself",
  name: "",
  age: "",
  phone: "",
  email: "",
  country: "",
  message: "",
};

export function JoinCommunityDialog({ courseTitle, children }: JoinCommunityDialogProps) {
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [website, setWebsite] = useState(""); // honeypot
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const forChild = form.enrollingFor === "my_child";

  function updateField<K extends keyof EnrolForm>(key: K, value: EnrolForm[K]) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  function resetAndClose() {
    setOpen(false);
    // keep what was typed if they only closed it by accident
    if (!submitted) return;
    setTimeout(() => {
      setForm(emptyForm);
      setSubmitted(false);
    }, 200);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);
    try {
      const res = await fetch("/api/join-community", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, courseTitle, website }),
      });
      const json = (await res.json()) as { ok: boolean; error?: string };
      if (!res.ok || !json.ok) {
        setError(json.error ?? "Something went wrong — please try again.");
        return;
      }
      setSubmitted(true);
    } catch {
      setError("Something went wrong — please try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next) resetAndClose();
        else setOpen(true);
      }}
    >
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="max-h-[calc(100svh-2rem)] max-w-[520px] overflow-y-auto">
        {submitted ? (
          <div>
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-green/15">
              <span className="text-xl leading-none font-extrabold text-green">✓</span>
            </div>
            <DialogTitle className={`mt-4 ${titleClasses}`}>You&apos;re enrolled</DialogTitle>
            <DialogDescription>
              Thank you, {form.name.trim().split(" ")[0]}. We have your details for {courseTitle}. One last step: join the
              WhatsApp community to get class links and updates.
            </DialogDescription>
            <a
              href={WHATSAPP_COMMUNITY_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-6 flex h-[52px] items-center justify-center gap-[9px] rounded-full bg-green text-[15px] font-bold text-white transition-transform duration-200 hover:brightness-[1.07]"
            >
              Join community on WhatsApp →
            </a>
          </div>
        ) : (
          <div>
            <DialogTitle className={titleClasses}>Enroll in {courseTitle}</DialogTitle>
            <DialogDescription>Leave your details and we&apos;ll get you into the class.</DialogDescription>

            <form onSubmit={handleSubmit} className="mt-5 flex flex-col gap-[14px]">
              <div role="group" aria-label="Who is enrolling?" className="grid grid-cols-2 gap-1 rounded-full bg-surface-2 p-1">
                {(
                  [
                    ["myself", "For myself"],
                    ["my_child", "For my child"],
                  ] as const
                ).map(([value, label]) => (
                  <button
                    key={value}
                    type="button"
                    aria-pressed={form.enrollingFor === value}
                    onClick={() => updateField("enrollingFor", value)}
                    className={`h-9 rounded-full text-[13px] font-bold transition-colors ${
                      form.enrollingFor === value ? "bg-surface text-primary shadow-sm" : "text-muted hover:text-ink"
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-[minmax(0,1fr)_96px] gap-3.5">
                <label className={labelClasses}>
                  {forChild ? "Child's full name" : "Full name"}
                  <input
                    required
                    maxLength={80}
                    value={form.name}
                    onChange={(e) => updateField("name", e.target.value)}
                    autoComplete={forChild ? "off" : "name"}
                    placeholder="Aisha Khan"
                    className={inputClasses}
                  />
                </label>
                <label className={labelClasses}>
                  Age
                  <input
                    required
                    value={form.age}
                    onChange={(e) => updateField("age", e.target.value)}
                    type="number"
                    min={3}
                    max={120}
                    placeholder={forChild ? "9" : "24"}
                    className={inputClasses}
                  />
                </label>
              </div>

              <label className={labelClasses}>
                {forChild ? "Parent's WhatsApp number" : "WhatsApp number"}
                <input
                  required
                  value={form.phone}
                  onChange={(e) => updateField("phone", e.target.value)}
                  type="tel"
                  autoComplete="tel"
                  placeholder="+44 7700 900123"
                  className={inputClasses}
                />
              </label>

              <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                <label className={labelClasses}>
                  {forChild ? "Parent's email" : "Email"}
                  <input
                    required
                    value={form.email}
                    onChange={(e) => updateField("email", e.target.value)}
                    type="email"
                    autoComplete="email"
                    placeholder="you@email.com"
                    className={inputClasses}
                  />
                </label>
                <label className={labelClasses}>
                  Country
                  <input
                    required
                    maxLength={120}
                    value={form.country}
                    onChange={(e) => updateField("country", e.target.value)}
                    autoComplete="country-name"
                    placeholder="United Kingdom"
                    className={inputClasses}
                  />
                </label>
              </div>

              <label className={labelClasses}>
                <span>
                  Anything we should know? <span className="font-normal text-muted">(optional)</span>
                </span>
                <textarea
                  value={form.message}
                  onChange={(e) => updateField("message", e.target.value)}
                  rows={2}
                  maxLength={1000}
                  placeholder="Your level, what you hope to learn…"
                  className={`${fieldClasses} resize-y py-[11px]`}
                />
              </label>

              {/* Honeypot: hidden from people, tempting to bots. */}
              <input
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
                name="website"
                tabIndex={-1}
                autoComplete="off"
                aria-hidden="true"
                className="absolute -left-[9999px] h-0 w-0 opacity-0"
              />

              <button
                type="submit"
                disabled={isSubmitting}
                className="mt-1 flex h-[50px] shrink-0 cursor-pointer items-center justify-center rounded-full bg-primary text-[14.5px] font-bold text-primary-ink transition hover:brightness-[1.07] disabled:cursor-wait disabled:opacity-60"
              >
                {isSubmitting ? "Enrolling…" : "Enroll now"}
              </button>
              {error && (
                <p role="alert" className="text-center text-sm font-semibold text-red-600">
                  {error}
                </p>
              )}
            </form>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
