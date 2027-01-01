"use client";

import type { ReactNode } from "react";
import type { ArabicKeyboardControl } from "@/components/student/notes/editor/use-arabic-keyboard";
import { BackspaceIcon, EnterIcon } from "@/components/student/portal-icons";
import { ARABIC_LETTERS, ARABIC_SIGNS, type ArabicKey } from "@/lib/student-notes/arabic-keys";

interface KeyProps {
  label?: string;
  onPress: () => void;
  className?: string;
  children: ReactNode;
}

function Key({ label, onPress, className = "", children }: KeyProps) {
  return (
    <button
      type="button"
      tabIndex={-1}
      aria-label={label}
      title={label}
      // Keep the cursor where the letter should go.
      onMouseDown={(e) => e.preventDefault()}
      onClick={onPress}
      className={`relative flex h-10 touch-manipulation items-center justify-center rounded-lg border border-border bg-surface text-ink select-none hover:border-border-strong hover:bg-primary-soft active:bg-primary active:text-white ${className}`}
    >
      {children}
    </button>
  );
}

const isMark = (char: string) => /\p{M}/u.test(char);

const barButton = "h-8 shrink-0 rounded-lg px-3 text-[12.5px] font-semibold whitespace-nowrap transition-colors pointer-coarse:h-10";

/** Shown while writing in Arabic: what is on, and the letters for students without an Arabic keyboard. */
export function ArabicKeyboard({ control }: { control: ArabicKeyboardControl }) {
  const letter = ({ char, latin, name }: ArabicKey) => (
    <Key key={char} label={name} onPress={() => control.insert(char)}>
      <span lang="ar" className="text-[21px] leading-none [font-family:var(--font-naskh),serif]">
        {isMark(char) ? `\u25CC${char}` : char}
      </span>
      {latin && (
        <span aria-hidden dir="ltr" className="absolute top-0.5 left-1 font-mono text-[10px] leading-none opacity-60 [@media(hover:none)]:hidden">
          {latin}
        </span>
      )}
    </Key>
  );

  return (
    <div role="group" aria-label="Arabic keyboard" className="@container">
      <div className="flex items-center gap-1.5">
        <p className="mr-auto min-w-0 truncate text-[12.5px] text-muted">
          <span className="font-semibold text-ink">Writing in Arabic</span>
          <span className="hidden @min-[560px]:inline [@media(hover:none)]:hidden">. Type with your keyboard: b = ب, s = س, m = م</span>
        </p>
        <button
          type="button"
          aria-expanded={control.letters}
          onMouseDown={(e) => e.preventDefault()}
          onClick={control.toggleLetters}
          className={`${barButton} text-ink hover:bg-surface-2`}
        >
          {control.letters ? "Hide letters" : "Show letters"}
        </button>
        <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={control.toggle} className={`${barButton} bg-primary text-white hover:brightness-110`}>
          Done
        </button>
      </div>
      {control.letters && (
        <div className="mt-2">
          <div dir="rtl" className="grid grid-cols-9 gap-1 @min-[560px]:grid-cols-12">
            {ARABIC_LETTERS.map(letter)}
          </div>
          <div dir="rtl" className="mt-1 grid grid-cols-6 gap-1 @min-[560px]:grid-cols-12">
            {ARABIC_SIGNS.map(letter)}
          </div>
          <div className="mt-1 flex gap-1">
            <Key label="Delete" onPress={control.backspace} className="w-14">
              <BackspaceIcon />
            </Key>
            <Key label="Space" onPress={() => control.insert(" ")} className="flex-1 text-[12.5px]">
              Space
            </Key>
            <Key label="New line" onPress={control.enter} className="w-14">
              <EnterIcon />
            </Key>
          </div>
        </div>
      )}
    </div>
  );
}
