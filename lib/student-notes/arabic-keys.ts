// The on-screen Arabic keyboard: its letters, and the English key that types each one by sound.

export interface ArabicKey {
  char: string;
  /** Key on an English keyboard that types this letter. */
  latin?: string;
  /** Read out by screen readers where the character alone is not enough. */
  name?: string;
}

/** In the order students learn them, so nobody needs to know an Arabic keyboard layout. */
export const ARABIC_LETTERS: ArabicKey[] = [
  { char: "ا", latin: "a" }, { char: "ب", latin: "b" }, { char: "ت", latin: "t" }, { char: "ث", latin: "v" },
  { char: "ج", latin: "j" }, { char: "ح", latin: "H" }, { char: "خ", latin: "x" }, { char: "د", latin: "d" },
  { char: "ذ", latin: "V" }, { char: "ر", latin: "r" }, { char: "ز", latin: "z" }, { char: "س", latin: "s" },
  { char: "ش", latin: "c" }, { char: "ص", latin: "S" }, { char: "ض", latin: "D" }, { char: "ط", latin: "T" },
  { char: "ظ", latin: "Z" }, { char: "ع", latin: "e" }, { char: "غ", latin: "g" }, { char: "ف", latin: "f" },
  { char: "ق", latin: "q" }, { char: "ك", latin: "k" }, { char: "ل", latin: "l" }, { char: "م", latin: "m" },
  { char: "ن", latin: "n" }, { char: "ه", latin: "h" }, { char: "و", latin: "w" }, { char: "ي", latin: "y" },
  { char: "ة", latin: "p" }, { char: "ى", latin: "Y" }, { char: "ء", latin: "'" }, { char: "أ", latin: "A" },
  { char: "إ", latin: "I" }, { char: "آ", latin: "M" }, { char: "ؤ", latin: "W" }, { char: "ئ", latin: "E" },
];

/** Vowel signs go after the letter they belong to. */
export const ARABIC_SIGNS: ArabicKey[] = [
  { char: "\u064E", latin: "o", name: "Fatha" },
  { char: "\u0650", latin: "i", name: "Kasra" },
  { char: "\u064F", latin: "u", name: "Damma" },
  { char: "\u0652", latin: "=", name: "Sukun" },
  { char: "\u0651", latin: "+", name: "Shadda" },
  { char: "\u064B", latin: "O", name: "Fathatan" },
  { char: "\u064D", latin: "N", name: "Kasratan" },
  { char: "\u064C", latin: "U", name: "Dammatan" },
  { char: "\u0670", name: "Small alif" },
  { char: "،", latin: ",", name: "Comma" },
  { char: "؛", latin: ";", name: "Semicolon" },
  { char: "؟", latin: "?", name: "Question mark" },
];

const BY_LATIN = new Map([...ARABIC_LETTERS, ...ARABIC_SIGNS].flatMap((k) => (k.latin ? [[k.latin, k.char] as const] : [])));

/** The Arabic letter for a key on an English keyboard. A capital with no letter of its own works like the small one. */
export function arabicForKey(key: string): string | null {
  if (key.length !== 1) return null;
  return BY_LATIN.get(key) ?? BY_LATIN.get(key.toLowerCase()) ?? null;
}
