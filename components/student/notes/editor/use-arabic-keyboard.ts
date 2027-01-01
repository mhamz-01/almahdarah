"use client";

import type { Editor } from "@tiptap/core";
import { useEffect, useEffectEvent, useState, type KeyboardEvent, type RefObject } from "react";
import { arabicForKey } from "@/lib/student-notes/arabic-keys";

const LETTERS_HIDDEN_KEY = "almahdrah-arabic-keyboard-hidden";
const FIELDS = "input, textarea, .ProseMirror";

function lettersWereHidden(): boolean {
  try {
    return localStorage.getItem(LETTERS_HIDDEN_KEY) === "1";
  } catch {
    return false;
  }
}

function rememberLettersHidden(hidden: boolean) {
  try {
    if (hidden) localStorage.setItem(LETTERS_HIDDEN_KEY, "1");
    else localStorage.removeItem(LETTERS_HIDDEN_KEY);
  } catch {}
}

export interface ArabicKeyboardControl {
  /** Writing in Arabic: the English keys type Arabic letters. */
  on: boolean;
  start: () => void;
  toggle: () => void;
  /** The letters to click. They can be hidden by someone who types by key. */
  letters: boolean;
  toggleLetters: () => void;
  insert: (char: string) => void;
  backspace: () => void;
  enter: () => void;
}

/**
 * Arabic writing, switched on and off with one button. While it is on, whichever field of
 * the notes is in use (the note, its title, "Note this moment") gets Arabic letters, from
 * the English keys or from the letters on the screen.
 */
export function useArabicKeyboard(rootRef: RefObject<HTMLElement | null>, editor: Editor) {
  const [on, setOn] = useState(false);
  const [letters, setLetters] = useState(() => !lettersWereHidden());
  const showing = on && letters;

  // A phone would otherwise show its own keyboard on top of this one.
  useEffect(() => {
    const root = rootRef.current;
    if (!root || !showing) return;
    const changed = new Map<HTMLElement, string | null>();
    const quiet = (el: HTMLElement) => {
      if (changed.has(el)) return;
      changed.set(el, el.getAttribute("inputmode"));
      el.setAttribute("inputmode", "none");
    };
    const onFocusIn = (e: FocusEvent) => {
      const field = (e.target as HTMLElement).closest<HTMLElement>(FIELDS);
      if (field) quiet(field);
    };
    root.querySelectorAll<HTMLElement>(FIELDS).forEach(quiet);
    root.addEventListener("focusin", onFocusIn);
    return () => {
      root.removeEventListener("focusin", onFocusIn);
      changed.forEach((before, el) => (before === null ? el.removeAttribute("inputmode") : el.setAttribute("inputmode", before)));
    };
  }, [showing, rootRef]);

  // After the effect above, so a phone does not bring up its own keyboard first.
  const focusField = useEffectEvent(() => void field());
  useEffect(() => {
    if (on) focusField();
  }, [on]);

  /** The field being typed in; the note itself when nothing is. */
  function field(): HTMLElement {
    const active = document.activeElement as HTMLElement | null;
    if (active && rootRef.current?.contains(active) && active.matches(FIELDS)) return active;
    editor.view.focus();
    return editor.view.dom;
  }

  // The browser's own insert command works the same in inputs and in the note, keeps
  // undo working, and lets React and the editor see the change as ordinary typing.
  const insert = (char: string) => {
    field();
    document.execCommand("insertText", false, char);
  };

  /** Lets the note's own rules (leave a list, turn a block back into text) answer a key first. */
  const press = (target: HTMLElement, key: string): boolean => {
    const event = new window.KeyboardEvent("keydown", { key, bubbles: true, cancelable: true });
    if (target === editor.view.dom) return Boolean(editor.view.someProp("handleKeyDown", (handle) => handle(editor.view, event)));
    return !target.dispatchEvent(event);
  };

  const backspace = () => {
    if (!press(field(), "Backspace")) document.execCommand("delete");
  };

  const enter = () => {
    const target = field();
    if (!press(target, "Enter") && target instanceof HTMLInputElement) target.form?.requestSubmit();
  };

  /** "/sub" and the like choose from the menu, so they stay in English. */
  const inSlashMenu = (target: EventTarget) => target === editor.view.dom && editor.state.selection.$from.parent.textContent.startsWith("/");

  function onKeyDownCapture(e: KeyboardEvent) {
    if ((e.ctrlKey || e.metaKey) && e.altKey && e.code === "Digit4") {
      e.preventDefault();
      e.stopPropagation();
      setOn(!on);
      return;
    }
    if (!on || e.ctrlKey || e.metaKey || e.altKey || e.nativeEvent.isComposing) return;
    if (!(e.target as HTMLElement).matches(FIELDS) || inSlashMenu(e.target)) return;
    const char = arabicForKey(e.key);
    if (!char) return;
    e.preventDefault();
    e.stopPropagation();
    insert(char);
  }

  const control: ArabicKeyboardControl = {
    on,
    start: () => setOn(true),
    toggle: () => setOn(!on),
    letters,
    toggleLetters: () => {
      setLetters(!letters);
      rememberLettersHidden(letters);
    },
    insert,
    backspace,
    enter,
  };
  return { control, onKeyDownCapture };
}
