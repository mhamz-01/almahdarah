import type { ReactNode } from "react";

/* Four flat drawings for "What your child will learn", in one palette. */
const gold = "#e9b949";
const cream = "#f7dc93";
const teal = "#2f7f9c";
const night = "#0b1530";
const wood = "#a8683a";

const Scene = ({ bg, children }: { bg: string; children: ReactNode }) => (
  <svg viewBox="0 0 480 300" aria-hidden="true" preserveAspectRatio="xMidYMid slice">
    <rect width="480" height="300" fill={bg} />
    {children}
  </svg>
);

/** An open book on its stand, with the first letters rising from it. */
const Quran = () => (
  <Scene bg="#1b3468">
    <circle cx="240" cy="150" r="118" fill="#25447f" />
    <circle cx="240" cy="150" r="82" fill="#305496" />
    <g fill={cream} fontFamily="var(--font-story-arabic), serif" fontSize="58" textAnchor="middle">
      <text x="318" y="92">ا</text>
      <text x="240" y="76">ب</text>
      <text x="162" y="92">ت</text>
    </g>
    <g stroke={wood} strokeWidth="15" strokeLinecap="round">
      <path d="M168 266 300 194M312 266 180 194" />
    </g>
    <path d="M240 208C206 180 158 172 112 178V122C158 114 206 124 240 150 274 124 322 114 368 122V178C322 172 274 180 240 208Z" fill={gold} />
    <path d="M240 196C208 170 164 161 122 166V112C164 106 208 116 240 142Z" fill="#fff8e6" />
    <path d="M240 196C272 170 316 161 358 166V112C316 106 272 116 240 142Z" fill="#fdeec6" />
    <g fill="none" stroke={teal} strokeWidth="4" strokeLinecap="round" opacity=".55">
      <path d="M140 126c28-1 56 6 80 20M140 141c28-1 56 6 80 20M140 156c20 0 40 4 58 11" />
      <path d="M340 126c-28-1-56 6-80 20M340 141c-28-1-56 6-80 20M340 156c-20 0-40 4-58 11" />
    </g>
  </Scene>
);

/** A mosque under the crescent. */
const Studies = () => (
  <Scene bg="#17506a">
    <circle cx="240" cy="166" r="124" fill="#1f6583" />
    <path d="M418 34a27 27 0 1 0 20 45 32 32 0 0 1-20-45Z" fill={cream} />
    <g fill={cream}>
      <circle cx="84" cy="62" r="3.5" />
      <circle cx="142" cy="34" r="2.5" />
      <circle cx="328" cy="36" r="2.5" />
      <circle cx="424" cy="138" r="3" />
    </g>
    <g fill="#fff8e6">
      <path d="M96 132h28v132H96zM356 132h28v132h-28z" />
      <path d="M144 182h192v82H144z" />
    </g>
    <g fill={gold}>
      <path d="M92 132c0-18 12-24 18-40 6 16 18 22 18 40ZM352 132c0-18 12-24 18-40 6 16 18 22 18 40Z" />
      <path d="M170 182c-14-54 40-68 70-106 30 38 84 52 70 106Z" />
      <path d="M237 56h6v24h-6zM138 176h204v12H138zM92 156h36v8H92zM352 156h36v8h-36z" />
    </g>
    <path d="M212 264v-32c0-18 16-25 28-38 12 13 28 20 28 38v32Z" fill={night} />
    <path d="M225 264v-29c0-10 8-15 15-23 7 8 15 13 15 23v29Z" fill={gold} />
    <path d="M160 246v-20c0-9 7-12 13-19 6 7 13 10 13 19v20ZM294 246v-20c0-9 7-12 13-19 6 7 13 10 13 19v20Z" fill={teal} />
    <path d="M0 264h480v36H0z" fill="#0f3a4e" />
  </Scene>
);

const Leaf = ({ at, fill }: { at: string; fill: string }) => (
  <g transform={at}>
    <path d="M0 0C-26-14-32-44 0-72 32-44 26-14 0 0Z" fill={fill} />
    <path d="M0-4V-50" stroke="#fff" strokeOpacity=".4" strokeWidth="3" strokeLinecap="round" />
  </g>
);

/** A cared-for plant that has begun to carry hearts: good character, grown slowly. */
const Manners = () => (
  <Scene bg="#f3dfb0">
    <circle cx="240" cy="132" r="112" fill="#fbeecb" />
    <path d="M0 256h480v44H0z" fill="#dfbd78" />
    <path d="M240 210V84" stroke="#3f7a52" strokeWidth="8" strokeLinecap="round" />
    <Leaf at="translate(240 186) rotate(-62)" fill="#5b9c69" />
    <Leaf at="translate(240 172) rotate(60)" fill="#3f7a52" />
    <Leaf at="translate(240 134) rotate(-50) scale(.86)" fill="#3f7a52" />
    <Leaf at="translate(240 122) rotate(48) scale(.86)" fill="#5b9c69" />
    <path d="M240 92c-34-22-36-38-32-50 6-15 25-15 32 0 7-15 26-15 32 0 4 12 2 28-32 50Z" fill="#d9654f" />
    <path d="M146 92c-17-11-18-19-16-25 3-8 12-8 16 0 4-8 13-8 16 0 2 6 1 14-16 25ZM340 84c-17-11-18-19-16-25 3-8 12-8 16 0 4-8 13-8 16 0 2 6 1 14-16 25Z" fill="#e58d6f" />
    <path d="M184 206h112l-14 66c-1 6-5 8-10 8h-64c-5 0-9-2-10-8Z" fill="#c4703f" />
    <path d="M176 196h128v22H176z" fill="#d98450" />
    <path d="M193 240h94" stroke={cream} strokeWidth="6" strokeDasharray="2 13" strokeLinecap="round" />
  </Scene>
);

/** A lantern that stays lit and upright while the wind rushes past. */
const Identity = () => (
  <Scene bg="#2a2358">
    <g fill="none" strokeWidth="9" strokeLinecap="round">
      <path d="M-10 72h120c34 0 34-36 8-36" stroke="#5a4fa8" />
      <path d="M-10 128h146" stroke="#7b4fa0" />
      <path d="M-10 190h112" stroke="#5a4fa8" />
      <path d="M352 104h138" stroke="#7b4fa0" />
      <path d="M344 164h70c34 0 34 36 6 36" stroke="#5a4fa8" />
      <path d="M372 58h118M396 232h94" stroke="#46408a" />
    </g>
    <circle cx="240" cy="160" r="112" fill={gold} opacity=".14" />
    <circle cx="240" cy="160" r="78" fill={gold} opacity=".2" />
    <path d="M0 264h480v36H0z" fill="#1a163c" />
    <circle cx="240" cy="42" r="13" fill="none" stroke={gold} strokeWidth="6" />
    <path d="M198 96c4-24 30-26 42-42 12 16 38 18 42 42Z" fill={gold} />
    <path d="M188 94h104v14H188z" fill={cream} />
    <path d="M198 108h84l14 116H184Z" fill={night} />
    <path d="M207 118h66l11 96h-88Z" fill="#fbe7ae" />
    <path d="M240 128c20 26 27 40 27 54a27 27 0 0 1-54 0c0-14 7-28 27-54Z" fill="#e8973a" />
    <path d="M240 160c10 13 13 20 13 27a13 13 0 0 1-26 0c0-7 3-14 13-27Z" fill="#fff8e6" />
    <path d="M178 222h124v14H178z" fill={cream} />
    <path d="M190 236h100l14 30H176Z" fill={gold} />
  </Scene>
);

export const kidsArt = { quran: Quran, studies: Studies, manners: Manners, identity: Identity };
