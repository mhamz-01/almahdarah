"use client";

import { EditorContent, useEditor } from "@tiptap/react";
import { useEffect, useRef, useState, type MouseEvent, type ReactNode } from "react";
import { ConflictDialog } from "@/components/student/notes/conflict-dialog";
import { ArabicKeyboard } from "@/components/student/notes/editor/arabic-keyboard";
import { noteExtensions } from "@/components/student/notes/editor/extensions";
import styles from "@/components/student/notes/editor/note-editor.module.css";
import { QuickNote } from "@/components/student/notes/editor/quick-note";
import { SlashMenu } from "@/components/student/notes/editor/slash-menu";
import { HistoryButtons, Toolbar } from "@/components/student/notes/editor/toolbar";
import { useArabicKeyboard } from "@/components/student/notes/editor/use-arabic-keyboard";
import { NoteHeader, NoteName } from "@/components/student/notes/note-header";
import { NoteTitle } from "@/components/student/notes/note-title";
import { SaveIndicator } from "@/components/student/notes/save-indicator";
import { useNoteSaver } from "@/components/student/notes/use-note-saver";
import { naskh, naskhInText } from "@/lib/fonts-arabic";
import { useScrolledPast } from "@/lib/hooks/use-scrolled-past";
import { isEmptyDoc, NODE_TYPES, videoMoments } from "@/lib/student-notes/doc";
import { displayTitle } from "@/lib/student-notes/format";
import type { NoteNode, NoteRecord, Stamp, StampSource } from "@/lib/student-notes/types";

export interface NoteWorkspaceProps {
  note: NoteRecord;
  /** "page" centres the writing on a wide screen; "panel" fills a side panel. */
  variant?: "page" | "panel";
  subtitle?: string;
  /** Shows "Note this moment", stamped from this source. */
  stamps?: StampSource | null;
  /** A video time in the note was pressed. */
  onSeek?: (seconds: number) => void;
  /** Video times in the note, whenever they change. */
  onMoments?: (seconds: number[]) => void;
  /** Names the note in the header, above its save state. Without it, `start` does that. */
  name?: { label: string; icon: ReactNode };
  /** Left and right ends of the header. */
  start?: ReactNode;
  end?: ReactNode;
}

/** Where the cursor starts in a new note, so the student can write at once. On touch it would bring up the keyboard. */
function startingPoint(note: NoteRecord): "title" | "note" | null {
  if (!isEmptyDoc(note.doc) || !window.matchMedia("(pointer: fine)").matches) return null;
  return note.title ? "note" : "title";
}

const contentOf = (doc: NoteNode) => (doc.content?.length ? doc : "");

/**
 * The note editor with everything around it. It knows nothing about classes, lessons or
 * video players: those are passed in, so every screen uses this same component.
 * Load it through LazyNoteWorkspace, and give it `key={note.id}`.
 */
export function NoteWorkspace({ note, variant = "panel", subtitle, stamps, onSeek, onMoments, name, start, end }: NoteWorkspaceProps) {
  const [title, setTitle] = useState(note.title);
  const [moments, setMoments] = useState(() => videoMoments(note.doc));

  const [startIn] = useState(() => (variant === "page" ? startingPoint(note) : null));

  function trackMoments(doc: NoteNode) {
    const next = videoMoments(doc);
    setMoments((prev) => (prev.join() === next.join() ? prev : next));
  }

  const editor = useEditor({
    // This component never renders on the server (see lazy.tsx), so the editor can exist from the first render.
    immediatelyRender: true,
    extensions: noteExtensions,
    content: contentOf(note.doc),
    autofocus: startIn === "note",
    textDirection: "auto",
    editorProps: {
      attributes: { "aria-label": "Note", role: "textbox", "aria-multiline": "true" },
      // Keep a few lines visible around the cursor instead of typing against the edge.
      scrollThreshold: 72,
      scrollMargin: 96,
    },
    onUpdate: ({ editor: e }) => {
      const doc = e.getJSON() as NoteNode;
      saver.change({ doc });
      trackMoments(doc);
    },
  });

  const saver = useNoteSaver(note, (copy) => {
    setTitle(copy.title);
    editor.commands.setContent(contentOf(copy.doc), { emitUpdate: false });
    trackMoments(copy.doc);
  });

  const rootRef = useRef<HTMLDivElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const topRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLDivElement>(null);
  const scrolled = useScrolledPast(topRef, scrollRef);
  const titleHidden = useScrolledPast(titleRef, scrollRef);
  const keyboard = useArabicKeyboard(rootRef, editor);

  // The keyboard makes the writing area shorter: keep the cursor in view.
  useEffect(() => {
    if (keyboard.control.on && editor.isFocused) editor.commands.scrollIntoView();
  }, [keyboard.control.on, keyboard.control.letters, editor]);

  useEffect(() => onMoments?.(moments), [moments, onMoments]);

  function rename(next: string) {
    setTitle(next);
    saver.change({ title: next });
  }

  function addStamped(stamp: Stamp, text: string) {
    const { doc } = editor.state;
    const last = doc.lastChild;
    // Write on the empty last line if there is one, otherwise start a new line.
    const from = last?.type.name === "paragraph" && last.childCount === 0 ? doc.content.size - last.nodeSize : doc.content.size;
    editor
      .chain()
      .insertContentAt({ from, to: doc.content.size }, { type: NODE_TYPES.stampedNote, attrs: { ...stamp }, content: [{ type: "text", text }] })
      .run();
    requestAnimationFrame(() => editor.view.dom.lastElementChild?.scrollIntoView({ block: "nearest" }));
  }

  function onContentClick(e: MouseEvent<HTMLDivElement>) {
    const target = e.target as HTMLElement;
    const line = target.closest("[data-chip]")?.closest<HTMLElement>('[data-unit="video"]');
    if (line) onSeek?.(Number(line.dataset.value));
    else if (target === e.currentTarget || (target === editor.view.dom && e.clientY > (target.lastElementChild?.getBoundingClientRect().bottom ?? 0))) continueBelow();
  }

  /** Tiptap's focus command waits a moment, and keys pressed meanwhile would be lost. */
  const focusNow = () => editor.view.focus();

  /** The empty space below the note goes on with normal text, also after an Arabic line or a question. */
  function continueBelow() {
    const { doc } = editor.state;
    if (doc.lastChild?.type.name === "paragraph") editor.commands.focus("end");
    else editor.chain().insertContentAt(doc.content.size, { type: "paragraph" }).focus("end").run();
    focusNow();
  }

  const column = variant === "page" ? "mx-auto w-full max-w-[784px] px-5 sm:px-8" : "px-4 sm:px-6";

  return (
    <div ref={rootRef} onKeyDownCapture={keyboard.onKeyDownCapture} className={`${naskh.variable} ${naskhInText.variable} [font-family:var(--font-naskh-text),var(--font-geist),system-ui,sans-serif] @container flex h-full min-h-0 flex-col bg-surface`}>
      <NoteHeader
        scrolled={scrolled}
        leading={
          <>
            {start}
            {name && (
              <NoteName
                {...name}
                title={displayTitle(title)}
                showTitle={titleHidden}
                onShowTop={() => scrollRef.current?.scrollTo({ top: 0, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" })}
                state={saver.state}
              />
            )}
          </>
        }
        toolbar={<Toolbar editor={editor} keyboard={keyboard.control} />}
        trailing={
          <>
            {!name && <SaveIndicator state={saver.state} />}
            <HistoryButtons editor={editor} />
            {end}
          </>
        }
      />
      {saver.state.status === "failed" && (
        <p role="alert" className="bg-red-600/10 px-5 py-2 text-[13.5px] text-red-600">
          {saver.state.message}. Your writing is kept in this browser.
        </p>
      )}
      <div ref={scrollRef} data-note-scroll="" className={`soft-scroll min-h-0 flex-1 overflow-y-auto ${variant === "page" ? "pointer-fine:[scrollbar-gutter:stable_both-edges]" : "pointer-fine:[scrollbar-gutter:stable]"}`}>
        <div ref={topRef} aria-hidden className="h-px -mb-px" />
        <div className={`${column} flex min-h-full flex-col ${variant === "page" ? "pt-8 sm:pt-12" : "pt-6"}`}>
          <div ref={titleRef}>
            {note.kind === "lesson" ? (
              <h2 dir="auto" className="text-[24px] leading-[1.25] font-semibold tracking-[-0.02em] text-ink">{title}</h2>
            ) : (
              <NoteTitle
                value={title}
                onChange={rename}
                onDone={() => {
                  editor.commands.focus("start");
                  focusNow();
                }}
                autoFocus={startIn === "title"}
                className={variant === "page" ? "text-[30px] leading-[1.25] tracking-[-0.025em] sm:text-[36px]" : "text-[25px] leading-[1.25] tracking-[-0.02em]"}
              />
            )}
          </div>
          {subtitle && <p className="mt-1 text-[13.5px] text-muted">{subtitle}</p>}
          <div className={`relative flex flex-1 flex-col ${variant === "page" ? "mt-5" : "mt-4"}`}>
            <EditorContent editor={editor} onClick={onContentClick} className={`${styles.content} ${keyboard.control.on ? styles.writingArabic : ""} flex-1 pb-24`} />
            <SlashMenu editor={editor} onChoose={(item) => item.arabic && keyboard.control.start()} />
          </div>
        </div>
      </div>

      {keyboard.control.on && (
        <div className="shrink-0 border-t border-border bg-bg">
          <div className={`${column} py-2.5`}>
            <ArabicKeyboard control={keyboard.control} />
          </div>
        </div>
      )}
      {stamps && (
        <div className="shrink-0 border-t border-border">
          <div className={`${column} pt-3 pb-[max(env(safe-area-inset-bottom),12px)]`}>
            <QuickNote stamps={stamps} onAdd={addStamped} />
          </div>
        </div>
      )}
      <ConflictDialog open={saver.state.status === "conflict"} onChoose={saver.resolve} />
    </div>
  );
}
