"use client";

import type { Editor } from "@tiptap/core";
import { TEXT_STYLES, type TextStyle } from "@/components/student/notes/editor/text-styles";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { formatShortcut } from "@/lib/student-notes/shortcuts";

interface StyleMenuProps {
  editor: Editor;
  current: TextStyle;
  mac: boolean;
}

/** Text, Heading, Subheading, Quote: each shown the way it will look, with its shortcuts. */
export function StyleMenu({ editor, current, mac }: StyleMenuProps) {
  return (
    <Select value={current.id} onValueChange={(id) => TEXT_STYLES.find((s) => s.id === id)?.apply(editor)}>
      <SelectTrigger
        aria-label="Text style"
        className="h-9 w-[62px] shrink-0 gap-0.5 rounded-lg border-transparent bg-transparent @min-[440px]:border @min-[440px]:border-border-strong px-1.5 @min-[440px]:px-2 text-[13.5px] font-medium hover:bg-surface-2 focus-visible:shadow-[inset_0_0_0_2px_var(--primary)] focus:shadow-none data-[state=open]:bg-surface-2 @min-[440px]:w-[122px]"
      >
        <SelectValue>
          <span className="@min-[440px]:hidden">{current.short}</span>
          <span className="hidden @min-[440px]:inline">{current.label}</span>
        </SelectValue>
      </SelectTrigger>
      <SelectContent
        align="start"
        className="w-[min(350px,calc(100vw-24px))]"
        // Back to the same place in the note, ready to type.
        onCloseAutoFocus={(e) => {
          e.preventDefault();
          editor.view.focus();
        }}
      >
        {TEXT_STYLES.map((style) => (
          <SelectItem
            key={style.id}
            value={style.id}
            textValue={style.label}
            className="h-11 py-0"
            hint={
              <span className="ml-auto flex items-center gap-1.5 font-mono text-[11.5px] whitespace-nowrap text-muted">
                {style.typed && <kbd className="rounded bg-surface-2 px-1.5 py-0.5 font-[inherit]">{style.typed} space</kbd>}
                <kbd className="rounded bg-surface-2 px-1.5 py-0.5 font-[inherit] [@media(hover:none)]:hidden">{formatShortcut(style.shortcut, mac)}</kbd>
              </span>
            }
          >
            <span className={`text-ink ${style.preview}`}>{style.label}</span>
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
