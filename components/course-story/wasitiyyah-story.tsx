import type { ReactNode } from "react";
import { Beat, Eyebrow, StoryShell, StoryStart, styles } from "./story-parts";

/** al-ʿAqīdah al-Wāsiṭiyyah: from a storm of opinions to the middle way. */
export function WasitiyyahStory({ courseTitle, children }: { courseTitle: string; children: ReactNode }) {
  return (
    <StoryShell name="wasitiyyah">
      {/* the problem */}
      <Beat>
        <Eyebrow>Sound familiar?</Eyebrow>
        <h1 data-rise className={styles.headline}>
          &ldquo;Everyone says something else about Allah.
          <span className={styles.script}>Who is right?&rdquo;</span>
        </h1>
        <p data-rise className={styles.sub}>
          A clip. A comment. A doubt you can&rsquo;t answer.
        </p>
      </Beat>

      <Beat>
        <p data-rise className={styles.headline}>
          Your belief is the one thing you{" "}<b>cannot afford to guess</b>.
        </p>
        <p data-rise className={styles.sub}>
          Every prayer, every fast and every du&lsquo;a is built on it.
        </p>
        <p data-rise className={styles.next}>
          There is a way through the storm
        </p>
      </Beat>

      {/* the solution */}
      <Beat id="story-light">
        <Eyebrow>The middle way</Eyebrow>
        <h2 data-rise className={styles.headline}>
          Not lost on either side.
          <span className={styles.script}>Balanced.</span>
        </h2>
        <p data-rise dir="rtl" lang="ar" className={styles.arabic}>
          وَكَذَٰلِكَ جَعَلْنَاكُمْ أُمَّةً وَسَطًا
        </p>
        <p data-rise className={styles.quote}>
          &ldquo;And thus We have made you a middle nation.&rdquo;
        </p>
        <p data-rise className={styles.source}>
          Qur&rsquo;an 2:143
        </p>
      </Beat>

      <Beat>
        <p data-rise className={styles.lead}>
          A judge from Wasit asked <b>Ibn Taymiyyah</b> to write the creed down. He answered with a short, clear book:
          al-&lsquo;Aqeedah al-Wasitiyyah.
        </p>
        <p data-rise dir="rtl" lang="ar" className={styles.arabic}>
          لَيْسَ كَمِثْلِهِ شَيْءٌ ۖ وَهُوَ السَّمِيعُ الْبَصِيرُ
        </p>
        <p data-rise className={styles.quote}>
          &ldquo;There is nothing like Him, and He is the All-Hearing, the All-Seeing.&rdquo;
        </p>
        <p data-rise className={styles.source}>
          Qur&rsquo;an 42:11
        </p>
        <p data-rise className={styles.next}>
          Now study it, line by line
        </p>
      </Beat>

      {/* the course */}
      <StoryStart
        eyebrow="Ready for certainty?"
        headline={
          <>
            Learn it once.
            <span className={styles.script}>Stand firm.</span>
          </>
        }
        sub={
          <>
            Al-&lsquo;Aqeedah al-Wasitiyyah with evidence from the Qur&rsquo;an and Sunnah,{" "}
            <strong>taught by Haider bin Farooq.</strong>
          </>
        }
        banner={{ src: "/assets/courses/free-wasitiyyah.png", alt: "Al-Aqeedah al-Wasitiyyah", width: 1600, height: 900 }}
        points={[
          <>Allah&rsquo;s{" "}<b>Names &amp; Attributes</b></>,
          <>The{" "}<b>pillars of faith</b></>,
          <>Answers{" "}<b>with evidence</b></>,
        ]}
        closing={
          <>
            Replace the doubt. <b>Build certainty.</b>
          </>
        }
        badge=""
        courseTitle={courseTitle}
        when="Watch anytime, at your own pace"
      />

      {/* the rest of the course details, over the same scene */}
      <div className={styles.details}>{children}</div>
    </StoryShell>
  );
}
