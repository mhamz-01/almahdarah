import type { ComponentProps } from "react";

// One button look for the whole notes module, as a button or as a link.

const TONES = {
  primary: "bg-primary text-white hover:brightness-110",
  outline: "border border-border-strong bg-surface text-ink hover:border-ink",
  danger: "bg-red-600 text-white hover:brightness-110",
  gold: "bg-gold text-navy hover:brightness-105",
  onDark: "border border-white/45 text-white hover:bg-white/10",
} as const;

export type NoteButtonTone = keyof typeof TONES;

const classes = (tone: NoteButtonTone, extra = "") =>
  `inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-full px-5 text-[14px] font-semibold whitespace-nowrap transition disabled:opacity-60 ${TONES[tone]} ${extra}`;

export function NoteButton({ tone = "outline", className, ...props }: ComponentProps<"button"> & { tone?: NoteButtonTone }) {
  return <button type="button" className={classes(tone, className)} {...props} />;
}

export function ExternalButtonLink({ tone = "outline", className, ...props }: ComponentProps<"a"> & { tone?: NoteButtonTone }) {
  return <a target="_blank" rel="noopener noreferrer" className={classes(tone, className)} {...props} />;
}
