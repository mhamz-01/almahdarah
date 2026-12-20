import type { ReactNode } from "react";
import { Beat, Eyebrow, StoryShell, StoryStart, styles } from "./story-parts";

/** The ʿUmdat al-Aḥkām course page, told the way its carousel tells it. */
export function HadithStory({ courseTitle, children }: { courseTitle: string; children: ReactNode }) {
  return (
    <StoryShell name="hadith">
      {/* slide 1: the problem */}
      <Beat>
        <Eyebrow>Sound familiar?</Eyebrow>
        <h1 data-rise className={styles.headline}>
          &ldquo;Every video says something
          <span className={styles.script}>different.</span>
          Who do I even{" "}<b>follow</b>?&rdquo;
        </h1>
        <p data-rise className={styles.sub}>
          Scroll. Save. Pray. Doubt. Repeat.
        </p>
      </Beat>

      <Beat>
        <p data-rise className={styles.headline}>
          Wudu. Salah. Fasting. You do them{" "}<b>every single day</b>.
        </p>
        <p data-rise className={styles.sub}>
          But are you sure you&rsquo;re doing them right?
        </p>
        <p data-rise className={styles.next}>
          The Companions never had to guess
        </p>
      </Beat>

      {/* slide 2: the standard */}
      <Beat id="story-light">
        <Eyebrow>The standard he ﷺ left</Eyebrow>
        <h2 data-rise className={styles.headline}>
          Pray as you have seen me
          <span className={styles.script}>pray.</span>
        </h2>
        <p data-rise dir="rtl" lang="ar" className={styles.arabic}>
          صلُّوا كما رأيتموني أصلّي
        </p>
        <p data-rise className={styles.source}>
          The Prophet ﷺ · Sahih al-Bukhari
        </p>
      </Beat>

      <Beat>
        <p data-rise className={styles.lead}>
          And for the one who <b>learns</b> it:
        </p>
        <p data-rise dir="rtl" lang="ar" className={styles.arabic}>
          من يُرِدِ الله به خيرًا يفقّهه في الدين
        </p>
        <p data-rise className={styles.quote}>
          &ldquo;Whoever Allah wants good for, He gives understanding of the religion.&rdquo;
        </p>
        <p data-rise className={styles.source}>
          Sahih al-Bukhari &amp; Sahih Muslim
        </p>
        <p data-rise className={styles.next}>
          So learn it from the source
        </p>
      </Beat>

      {/* slide 3: the course */}
      <StoryStart
        eyebrow="Want to be sure?"
        headline={
          <>
            Learn it from the
            <span className={styles.script}>source.</span>
          </>
        }
        sub={
          <>
            &lsquo;Umdat al-Ahkam: the hadith of everyday rulings from Bukhari and Muslim,{" "}
            <strong>in a live course.</strong>
          </>
        }
        banner={{ src: "/assets/courses/free-umdah.jpg", alt: "Hadith course, al-ʿUmdah fi al-Ahkam", width: 1280, height: 720 }}
        points={[
          <><b>Purity</b>{" "}&amp; wudu</>,
          <><b>Salah</b>{" "}&amp; fasting</>,
          <>Straight from{" "}<b>Bukhari &amp; Muslim</b></>,
        ]}
        closing={
          <>
            Stop guessing. <b>Start knowing.</b>
          </>
        }
        courseTitle={courseTitle}
        when="Live every Wednesday · after Isha (PKT)"
      />

      {/* the rest of the course details, over the same scene */}
      <div className={styles.details}>{children}</div>
    </StoryShell>
  );
}
