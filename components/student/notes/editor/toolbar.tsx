"use client";

import type { Editor } from "@tiptap/core";
import { useEditorState } from "@tiptap/react";
import type { ReactNode } from "react";
import { StyleMenu } from "@/components/student/notes/editor/style-menu";
import { ARABIC_SHORTCUT, currentStyle, QUESTION_SHORTCUT, toggleQuestion } from "@/components/student/notes/editor/text-styles";
import type { ArabicKeyboardControl } from "@/components/student/notes/editor/use-arabic-keyboard";
import { Tooltip } from "@/components/ui/tooltip";
import { BulletListIcon, HighlightIcon, NumberListIcon, QuestionIcon, RedoIcon, UndoIcon } from "@/components/student/portal-icons";
import { NODE_TYPES } from "@/lib/student-notes/doc";
import { formatShortcut } from "@/lib/student-notes/shortcuts";

// The editor only ever runs in the browser (see lazy.tsx).
const isMac = typeof navigator !== "undefined" && /Mac|iPhone|iPad/.test(navigator.platform);

interface ToolButtonProps {
  label: string;
  onPress: () => void;
  /** Such as "Mod-B"; shown when pointing at the button. */
  shortcut?: string;
  active?: boolean;
  disabled?: boolean;
  /** Text beside the icon, when there is room for it. */
  text?: string;
  children: ReactNode;
}

function ToolButton({ label, onPress, shortcut, active, disabled, text, children }: ToolButtonProps) {
  return (
    <Tooltip
      label={label}
      keys={shortcut && formatShortcut(shortcut, isMac)}
      className="flex min-w-0 max-w-10 flex-1 @min-[560px]:max-w-none @min-[560px]:flex-none"
    >
      <button
        type="button"
        aria-label={label}
        aria-pressed={active}
        disabled={disabled}
        // Keep the cursor where it is in the note.
        onMouseDown={(e) => e.preventDefault()}
        onClick={onPress}
        className={`flex h-9 w-full items-center justify-center gap-1.5 rounded-lg text-[13.5px] font-medium transition-colors disabled:opacity-35 @min-[560px]:h-[34px] @min-[560px]:min-w-[34px] @min-[560px]:px-2 ${
          active ? "bg-primary-soft text-primary" : "text-ink hover:bg-surface-2"
        }`}
      >
        {children}
        {text && <span className="hidden @min-[640px]:inline">{text}</span>}
      </button>
    </Tooltip>
  );
}

const Separator = () => <span aria-hidden className="mx-1.5 hidden h-5 w-px shrink-0 bg-border-strong @min-[560px]:block" />;

export function Toolbar({ editor, keyboard }: { editor: Editor; keyboard: ArabicKeyboardControl }) {
  const state = useEditorState({
    editor,
    selector: ({ editor: e }) => ({
      style: currentStyle(e),
      bold: e.isActive("bold"),
      italic: e.isActive("italic"),
      underline: e.isActive("underline"),
      highlight: e.isActive("highlight"),
      bulletList: e.isActive("bulletList"),
      orderedList: e.isActive("orderedList"),
      question: e.isActive(NODE_TYPES.questionBlock),
    }),
  });
  const run = () => editor.chain().focus();

  return (
    // Sizes follow the notes panel (its container), not the window. Everything fits on one row, also on a phone.
    <div
      role="toolbar"
      aria-label="Formatting"
      className="flex w-full items-center @min-[560px]:w-fit @min-[560px]:gap-0.5"
    >
      <StyleMenu editor={editor} current={state.style} mac={isMac} />
      <Separator />
      <ToolButton label="Bold" shortcut="Mod-B" active={state.bold} onPress={() => run().toggleBold().run()}>
        <span className="text-[15px] font-bold">B</span>
      </ToolButton>
      <ToolButton label="Italic" shortcut="Mod-I" active={state.italic} onPress={() => run().toggleItalic().run()}>
        <span className="text-[15px] italic">I</span>
      </ToolButton>
      <ToolButton label="Underline" shortcut="Mod-U" active={state.underline} onPress={() => run().toggleUnderline().run()}>
        <span className="text-[15px] underline underline-offset-2">U</span>
      </ToolButton>
      <ToolButton label="Highlight" shortcut="Mod-Shift-H" active={state.highlight} onPress={() => run().toggleHighlight().run()}>
        <HighlightIcon />
      </ToolButton>
      <Separator />
      <ToolButton label="Bullet list" shortcut="Mod-Shift-8" active={state.bulletList} onPress={() => run().toggleBulletList().run()}>
        <BulletListIcon />
      </ToolButton>
      <ToolButton label="Numbered list" shortcut="Mod-Shift-7" active={state.orderedList} onPress={() => run().toggleOrderedList().run()}>
        <NumberListIcon />
      </ToolButton>
      <Separator />
      <ToolButton label="Write in Arabic" shortcut={ARABIC_SHORTCUT} text="Arabic" active={keyboard.on} onPress={keyboard.toggle}>
        <span aria-hidden className="text-[17px] leading-none [font-family:var(--font-naskh),serif]">
          ع
        </span>
      </ToolButton>
      <ToolButton label="Question for my teacher" shortcut={QUESTION_SHORTCUT} text="Question" active={state.question} onPress={() => toggleQuestion(editor)}>
        <QuestionIcon />
      </ToolButton>
    </div>
  );
}

export function HistoryButtons({ editor }: { editor: Editor }) {
  const { undo, redo } = useEditorState({ editor, selector: ({ editor: e }) => ({ undo: e.can().undo(), redo: e.can().redo() }) });
  return (
    <div className="flex w-[60px] shrink-0 @min-[380px]:w-[68px] @min-[560px]:w-auto">
      <ToolButton label="Undo" shortcut="Mod-Z" disabled={!undo} onPress={() => editor.chain().focus().undo().run()}>
        <UndoIcon />
      </ToolButton>
      <ToolButton label="Redo" shortcut="Mod-Shift-Z" disabled={!redo} onPress={() => editor.chain().focus().redo().run()}>
        <RedoIcon />
      </ToolButton>
    </div>
  );
}
