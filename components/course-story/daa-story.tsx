import type { ReactNode } from "react";
import { Beat, Eyebrow, StoryShell, StoryStart, styles } from "./story-parts";

/** The al-Dāʾ wa al-Dawāʾ course page (Arabic through the book), told the way its carousel tells it. */
export function DaaStory({ courseTitle, children }: { courseTitle: string; children: ReactNode }) {
  return (
    <StoryShell name="daa">
      {/* slide 1: the problem */}
      <Beat>
        <Eyebrow>Sound familiar?</Eyebrow>
        <h1 data-rise className={styles.headline}>
          &ldquo;I tried
          <span className={styles.script}>everything.</span>
          It only got{" "}<b>worse.</b>&rdquo;
        </h1>
        <p data-rise className={styles.sub}>
          Deleted it. Promised myself. Fell back. Again.
        </p>
      </Beat>

      <Beat>
        <p data-rise className={styles.lead}>
          Nearly 700 years ago, this exact question reached <b>Imam Ibn al-Qayyim</b>:
        </p>
        <p data-rise dir="rtl" lang="ar" className={styles.arabic}>
          وقد اجتهد في دفعها عن نفسه بكل طريق، فما تزداد إلا توقّدًا وشدّةً
        </p>
        <p data-rise className={styles.quote}>
          &ldquo;He has tried every way to push it away, yet it only burns stronger.&rdquo;
        </p>
        <p data-rise className={styles.next}>
          His answer became a whole book
        </p>
      </Beat>

      {/* slide 2: the cure */}
      <Beat id="story-light">
        <Eyebrow>His answer starts here</Eyebrow>
        <h2 data-rise className={styles.headline}>
          Allah sent down no disease without sending down its
          <span className={styles.script}>cure.</span>
        </h2>
        <p data-rise dir="rtl" lang="ar" className={styles.arabic}>
          ما أنزل الله داءً إلا أنزل له شفاءً
        </p>
        <p data-rise className={styles.source}>
          The Prophet ﷺ · Sahih al-Bukhari
        </p>
      </Beat>

      <Beat>
        <p data-rise className={styles.lead}>
          And the first medicine he points to:
        </p>
        <p data-rise dir="rtl" lang="ar" className={styles.arabic}>
          والدعاء من أنفع الأدوية، وهو عدو البلاء، يدافعه ويعالجه
        </p>
        <p data-rise className={styles.quote}>
          &ldquo;Du&lsquo;a is among the most beneficial of medicines. It is the enemy of affliction: it fights it off and
          treats it.&rdquo;
        </p>
        <p data-rise className={styles.source}>
          Ibn al-Qayyim · al-Da&rsquo; wa al-Dawa&rsquo;
        </p>
        <p data-rise className={styles.next}>
          But that is only the first dose
        </p>
      </Beat>

      {/* slide 3: the full course */}
      <StoryStart
        eyebrow="Want the full answer?"
        headline={
          <>
            Get the whole
            <span className={styles.script}>prescription.</span>
          </>
        }
        sub={
          <>
            Study Ibn al-Qayyim&rsquo;s book that answers it, page by page, <strong>in a live course.</strong>
          </>
        }
        banner={{ src: "/assets/courses/free-daa-wad-dawa.png", alt: "Ad-Daa wad Dawa", width: 1600, height: 900 }}
        points={[
          <>Why a sin keeps{" "}<b>pulling you back</b></>,
          <>How du&lsquo;a{" "}<b>fights</b>{" "}what you&rsquo;re facing</>,
          <>The way{" "}<b>out</b>, step by step</>,
        ]}
        closing={
          <>
            You tried everything else. <b>Now try the cure.</b>
          </>
        }
        courseTitle={courseTitle}
        when="Live every Tuesday · after Isha (PKT)"
      />

      {/* the rest of the course details, over the same scene */}
      <div className={styles.details}>{children}</div>
    </StoryShell>
  );
}
