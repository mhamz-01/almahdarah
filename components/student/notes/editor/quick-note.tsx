"use client";

import { useEffect, useState, type FormEvent } from "react";
import { ArrowUpIcon, ClockIcon } from "@/components/student/portal-icons";
import type { Stamp, StampSource } from "@/lib/student-notes/types";

/** "Note this moment": one line, stamped with the time the student began typing it. */
export function QuickNote({ stamps, onAdd }: { stamps: StampSource; onAdd: (stamp: Stamp, text: string) => void }) {
  const [text, setText] = useState("");
  const [now, setNow] = useState(() => stamps.read());
  const [started, setStarted] = useState<Stamp | null>(null);

  useEffect(() => {
    const timer = setInterval(() => setNow(stamps.read()), 1000);
    return () => clearInterval(timer);
  }, [stamps]);

  function type(next: string) {
    setText(next);
    if (!next.trim()) setStarted(null);
    else if (!started) setStarted(stamps.read());
  }

  function submit(e: FormEvent) {
    e.preventDefault();
    const stamp = started ?? stamps.read();
    if (!text.trim() || !stamp) return;
    onAdd(stamp, text.trim());
    setText("");
    setStarted(null);
  }

  return (
    <form
      onSubmit={submit}
      className="flex h-12 items-center gap-2.5 rounded-xl border border-border-strong bg-bg pr-1.5 pl-3 focus-within:border-primary focus-within:shadow-[0_0_0_3px_var(--primary-soft)]"
    >
      <span className="flex shrink-0 items-center gap-1.5 font-mono text-[12.5px] text-primary">
        <ClockIcon className="h-4 w-4" />
        {(started ?? now)?.label ?? "--:--"}
      </span>
      <input
        type="text"
        dir="auto"
        aria-label="Note this moment"
        placeholder="Note this moment"
        value={text}
        onChange={(e) => type(e.target.value)}
        className="h-full min-w-0 flex-1 bg-transparent text-[16px] text-ink outline-none placeholder:text-muted sm:text-[15px]"
      />
      <button
        type="submit"
        aria-label="Add to notes"
        disabled={!text.trim()}
        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary text-white transition-opacity disabled:opacity-40"
      >
        <ArrowUpIcon />
      </button>
    </form>
  );
}
