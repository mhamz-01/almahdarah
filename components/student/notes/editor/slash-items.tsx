// What "/" at the start of a line offers. Add a new kind of block here to list it.

import type { Editor } from "@tiptap/core";
import type { ReactNode } from "react";
import { TEXT_STYLES, toggleQuestion } from "@/components/student/notes/editor/text-styles";
import { BulletListIcon, DividerIcon, NumberListIcon, QuestionIcon } from "@/components/student/portal-icons";

export interface SlashItem {
  id: string;
  label: string;
  hint: string;
  /** Other words that find it. */
  words: string;
  icon: ReactNode;
  /** Switches Arabic writing on. */
  arabic?: boolean;
  run: (e: Editor) => void;
}

const applyStyle = (id: string) => (e: Editor) => void TEXT_STYLES.find((s) => s.id === id)?.apply(e);
const glyph = (text: string) => <span className="text-[14px] font-semibold">{text}</span>;
const arabicGlyph = <span className="text-[19px] leading-none [font-family:var(--font-naskh),serif]">ع</span>;

export const SLASH_ITEMS: SlashItem[] = [
  { id: "heading", label: "Heading", hint: "Start a new part", words: "h1 title big", icon: glyph("H1"), run: applyStyle("heading") },
  { id: "subheading", label: "Subheading", hint: "A smaller heading", words: "h2 small", icon: glyph("H2"), run: applyStyle("subheading") },
  { id: "bullets", label: "Bullet list", hint: "A simple list", words: "points ul", icon: <BulletListIcon />, run: (e) => e.chain().focus().toggleBulletList().run() },
  { id: "numbers", label: "Numbered list", hint: "Steps in order", words: "ol 1 2 3", icon: <NumberListIcon />, run: (e) => e.chain().focus().toggleOrderedList().run() },
  {
    id: "arabic",
    label: "Write in Arabic",
    hint: "In a normal line",
    words: "عربي",
    icon: arabicGlyph,
    arabic: true,
    run: (e) => void e.commands.focus(),
  },
  {
    id: "arabic-box",
    label: "Arabic box",
    hint: "Makes an ayah or hadith stand out",
    words: "quran ayah hadith verse highlight آية",
    icon: <span className="rounded bg-surface-2 px-1">{arabicGlyph}</span>,
    arabic: true,
    run: applyStyle("arabic-box"),
  },
  { id: "question", label: "Question for my teacher", hint: "Remember to ask this", words: "ask", icon: <QuestionIcon />, run: (e) => void toggleQuestion(e) },
  { id: "quote", label: "Quote", hint: "Someone's words", words: "said", icon: <span className="font-serif text-[22px] leading-none">&ldquo;</span>, run: applyStyle("quote") },
  { id: "divider", label: "Divider", hint: "A line between parts", words: "hr separator", icon: <DividerIcon />, run: (e) => e.chain().focus().setHorizontalRule().run() },
];

/** Items whose name (or another word for them) has a word starting with what was typed. */
export function findSlashItems(query: string): SlashItem[] {
  const q = query.toLowerCase();
  return SLASH_ITEMS.filter((item) => `${item.label} ${item.words}`.toLowerCase().split(" ").some((word) => word.startsWith(q)));
}
