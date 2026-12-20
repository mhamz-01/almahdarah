import type { ReactNode } from "react";
import { Beat, Eyebrow, StoryShell, StoryStart, styles } from "./story-parts";

/** The al-Risālah al-Tadmuriyyah course page, told the way its carousel (Post 07) tells it. */
export function TadmuriyyahStory({ courseTitle, children }: { courseTitle: string; children: ReactNode }) {
  return (
    <StoryShell name="tadmuriyyah" scene="jpg">
      {/* slide 1: the problem */}
      <Beat>
        <Eyebrow>Sound familiar?</Eyebrow>
        <h1 data-rise className={styles.headline}>
          &ldquo;I believe. But they asked me
          <span className={styles.script}>why,</span>
          and I had{" "}<b>no answer</b>.&rdquo;
        </h1>
        <p data-rise className={styles.sub}>
          One clip. One debate. A hundred doubts.
        </p>
      </Beat>

      <Beat>
        <p data-rise className={styles.headline}>
          Who is Allah? How do we know Him? How should we speak about{" "}<b>His Names</b>?
        </p>
        <p data-rise className={styles.sub}>
          Your faith deserves real answers, not borrowed ones.
        </p>
        <p data-rise className={styles.next}>
          Once, three verses shook a man&rsquo;s heart
        </p>
      </Beat>

      {/* slide 2: the verse */}
      <Beat id="story-light">
        <Eyebrow>The verse that shook a heart</Eyebrow>
        <h2 data-rise className={styles.headline}>
          Were they created by nothing, or are they the
          <span className={styles.script}>creators?</span>
        </h2>
        <p data-rise dir="rtl" lang="ar" className={styles.arabic}>
          أَمْ خُلِقُوا مِنْ غَيْرِ شَيْءٍ أَمْ هُمُ الْخَالِقُونَ
        </p>
        <p data-rise className={styles.source}>
          Surah at-Tur · 52:35
        </p>
      </Beat>

      <Beat>
        <p data-rise className={styles.lead}>
          <b>Jubayr ibn Mut&lsquo;im</b> heard it before he was Muslim, and said:
        </p>
        <p data-rise dir="rtl" lang="ar" className={styles.arabic}>
          كاد قلبي أن يطير
        </p>
        <p data-rise className={styles.quote}>
          &ldquo;My heart almost flew.&rdquo; He also said it was the first time faith settled in his heart.
        </p>
        <p data-rise className={styles.source}>
          Sahih al-Bukhari
        </p>
        <p data-rise className={styles.next}>
          Your faith deserves answers like that
        </p>
      </Beat>

      {/* slide 3: the course */}
      <StoryStart
        eyebrow="Ready for real answers?"
        headline={
          <>
            Build your belief on
            <span className={styles.script}>certainty.</span>
          </>
        }
        sub={
          <>
            Ibn Taymiyyah&rsquo;s al-Risalah al-Tadmuriyyah: Allah&rsquo;s Names and Attributes, His law and decree,{" "}
            <strong>in a live course.</strong>
          </>
        }
        banner={{
          src: "/assets/courses/tadmuriyyah/banner.jpg",
          alt: "Al-Risalah al-Tadmuriyyah by Shaykh al-Islam Ibn Taymiyyah",
          width: 1400,
          height: 723,
        }}
        points={[
          <>Allah&rsquo;s{" "}<b>Names &amp; Attributes</b></>,
          <><b>Divine law</b>{" "}&amp; decree</>,
          <>Clear answers to{" "}<b>doubts</b></>,
        ]}
        closing={
          <>
            Don&rsquo;t just believe. <b>Know why.</b>
          </>
        }
        courseTitle={courseTitle}
        when="Live every Friday · after Isha (PKT)"
      />

      {/* the rest of the course details, over the same scene */}
      <div className={styles.details}>{children}</div>
    </StoryShell>
  );
}
