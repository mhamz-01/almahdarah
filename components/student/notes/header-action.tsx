import Link from "next/link";
import type { ReactNode } from "react";
import { Tooltip } from "@/components/ui/tooltip";

// The compact buttons in a note's header. The words go away when the header is short of
// room; the icon keeps its name for screen readers and when pointing at it.

const TONES = {
  plain: "text-ink hover:bg-surface-2",
  primary: "bg-primary text-white hover:brightness-110",
} as const;

const classes = (tone: keyof typeof TONES, square: boolean) =>
  `flex h-9 min-w-9 items-center justify-center gap-2 rounded-[10px] text-[13.5px] font-semibold whitespace-nowrap transition disabled:pointer-events-none disabled:text-muted pointer-coarse:h-10 pointer-coarse:min-w-10 ${square ? "" : "px-2.5"} ${TONES[tone]}`;

interface HeaderActionProps {
  label: string;
  icon: ReactNode;
  tone?: keyof typeof TONES;
  /** When the words are shown: "never", when there is "room", or "always". */
  words?: "never" | "room" | "always";
  /** Shown instead of a long label. */
  text?: string;
  /** Makes it a link. */
  href?: string;
  /** Sends the form it is in. */
  submit?: boolean;
  disabled?: boolean;
  onClick?: () => void;
  className?: string;
}

const WORDS = {
  never: "hidden",
  room: "hidden @min-[640px]:inline @min-[1180px]:hidden @min-[1440px]:inline",
  always: "",
} as const;

export function HeaderAction({ label, icon, tone = "plain", words = "room", text = label, href, submit, disabled, onClick, className = "" }: HeaderActionProps) {
  const shared = { "aria-label": label, className: classes(tone, words === "never") };
  const content = (
    <>
      {icon}
      <span className={WORDS[words]}>{text}</span>
    </>
  );
  return (
    <Tooltip label={label} className={`shrink-0 ${className}`}>
      {!href ? (
        <button type={submit ? "submit" : "button"} disabled={disabled} onClick={onClick} {...shared}>
          {content}
        </button>
      ) : (
        <Link href={href} prefetch={false} {...shared}>
          {content}
        </Link>
      )}
    </Tooltip>
  );
}
