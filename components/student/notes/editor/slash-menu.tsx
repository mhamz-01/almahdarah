"use client";

import type { Editor } from "@tiptap/core";
import { useEditorState } from "@tiptap/react";
import { useCallback, useEffect, useEffectEvent, useId, useState } from "react";
import { findSlashItems, type SlashItem } from "@/components/student/notes/editor/slash-items";

const MAX_HEIGHT = 400;

/** What follows "/" when that is all the line has; null when the menu should be closed. */
function slashQuery(editor: Editor): string | null {
  const { empty, $from } = editor.state.selection;
  if (!empty || !editor.isFocused || $from.parent.type.name !== "paragraph") return null;
  return /^\/([\p{L}\d]*)$/u.exec($from.parent.textContent)?.[1] ?? null;
}

interface SlashMenuProps {
  editor: Editor;
  /** Before an item is applied. */
  onChoose?: (item: SlashItem) => void;
}

/** Type "/" on an empty line to choose what the line becomes. Place it in the same scrolling, positioned box as the note. */
export function SlashMenu({ editor, onChoose }: SlashMenuProps) {
  const query = useEditorState({ editor, selector: ({ editor: e }) => slashQuery(e) });
  const [dismissed, setDismissed] = useState(false);
  const [marked, setMarked] = useState({ query: "", index: 0 });
  const id = useId();
  // Escape closes it for this "/" only.
  if (query === null && dismissed) setDismissed(false);

  const items = query === null || dismissed ? [] : findSlashItems(query);
  const index = marked.query === query ? Math.min(marked.index, items.length - 1) : 0;
  const open = items.length > 0;
  const activeId = open ? `${id}-${items[index].id}` : null;

  function choose(item: SlashItem) {
    onChoose?.(item);
    const { $from } = editor.state.selection;
    editor.commands.deleteRange({ from: $from.start(), to: $from.end() });
    item.run(editor);
  }

  const onKeyDown = useEffectEvent((e: KeyboardEvent) => {
    if (e.isComposing) return;
    const step = { ArrowDown: 1, ArrowUp: -1 }[e.key];
    if (step) setMarked({ query: query ?? "", index: (index + step + items.length) % items.length });
    else if (e.key === "Enter" || e.key === "Tab") choose(items[index]);
    else if (e.key === "Escape") setDismissed(true);
    else return;
    e.preventDefault();
    e.stopPropagation();
  });

  useEffect(() => {
    // The editor may not be on the page yet while the menu is closed.
    const box = open ? editor.view.dom.parentElement : null;
    if (!box) return;
    // Ahead of the editor, which would otherwise use Enter and the arrows itself.
    const listener = (e: KeyboardEvent) => onKeyDown(e);
    box.addEventListener("keydown", listener, true);
    return () => box.removeEventListener("keydown", listener, true);
  }, [open, editor]);

  useEffect(() => {
    if (!activeId) return;
    const { dom } = editor.view;
    dom.setAttribute("aria-activedescendant", activeId);
    document.getElementById(activeId)?.scrollIntoView({ block: "nearest" });
    return () => dom.removeAttribute("aria-activedescendant");
  }, [activeId, editor]);

  /** Under the line, or above it when there is more room there. */
  const place = useCallback(
    (el: HTMLDivElement | null) => {
      const parent = el?.offsetParent;
      const scroller = el?.closest("[data-note-scroll]");
      if (!el || !parent || !scroller) return;
      const line = editor.view.coordsAtPos(editor.state.selection.from);
      const box = parent.getBoundingClientRect();
      const view = scroller.getBoundingClientRect();
      const below = view.bottom - line.bottom - 16;
      const above = line.top - view.top - 16;
      const under = below >= Math.min(MAX_HEIGHT, el.offsetHeight) || below >= above;
      el.style.maxHeight = `${Math.min(MAX_HEIGHT, under ? below : above)}px`;
      if (under) el.style.top = `${line.bottom - box.top + 6}px`;
      else el.style.bottom = `${box.bottom - line.top + 6}px`;
    },
    [editor],
  );

  if (!open) return null;
  return (
    <div
      ref={place}
      role="listbox"
      aria-label="Turn this line into"
      className="soft-scroll select-content absolute z-30 w-[min(300px,100%)] overflow-y-auto rounded-xl border border-border bg-surface p-1.5 shadow-[var(--shadow-md)]"
    >
      {items.map((item, i) => (
        <div
          key={item.id}
          id={`${id}-${item.id}`}
          role="option"
          aria-selected={i === index}
          // Keep the cursor in the note.
          onMouseDown={(e) => e.preventDefault()}
          onPointerMove={() => i !== index && setMarked({ query: query ?? "", index: i })}
          onClick={() => choose(item)}
          className={`flex cursor-pointer items-center gap-3 rounded-lg px-1.5 py-1 ${i === index ? "bg-surface-2" : ""}`}
        >
          <span aria-hidden className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-border bg-surface text-ink">
            {item.icon}
          </span>
          <span className="min-w-0">
            <span className="block truncate text-[14px] leading-5 font-medium text-ink">{item.label}</span>
            <span className="block truncate text-[12px] leading-[17px] text-muted">{item.hint}</span>
          </span>
        </div>
      ))}
    </div>
  );
}
