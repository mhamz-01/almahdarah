import type { ReactNode } from "react";
import { Beat, Eyebrow, StoryShell, StoryStart, styles } from "./story-parts";

/** The Tafsīr course page, told the way the three-slide carousel tells it. */
export function TafsirStory({ courseTitle, children }: { courseTitle: string; children: ReactNode }) {
  return (
    <StoryShell name="tafsir" scene="jpg">
        {/* slide 1: the problem */}
        <Beat>
          <Eyebrow>Sound familiar?</Eyebrow>
          <h1 data-rise className={styles.headline}>
            &ldquo;I&rsquo;ve finished it
            <span className={styles.script}>every Ramadan.</span>
            But never <b>understood</b>{" "}it.&rdquo;
          </h1>
          <p data-rise className={styles.sub}>
            Fast recitation. No reflection. Same heart after.
          </p>
        </Beat>

        <Beat>
          <p data-rise className={styles.lead}>
            The Companions read it differently. <b>Ibn Mas&lsquo;ud</b> said:
          </p>
          <p data-rise dir="rtl" lang="ar" className={styles.arabic}>
            كان الرجل منا إذا تعلّم عشر آيات لم يجاوزهن حتى يعرف معانيهن والعمل بهن
          </p>
          <p data-rise className={styles.quote}>
            &ldquo;When one of us learned ten verses, he would not move past them until he knew their meanings and how to
            act on them.&rdquo;
          </p>
          <p data-rise className={styles.source}>
            Ibn Mas&lsquo;ud · Tafsir al-Tabari
          </p>
          <p data-rise className={styles.next}>
            So why was it sent down?
          </p>
        </Beat>

        {/* slide 2: why it was sent down */}
        <Beat id="story-light">
          <Eyebrow>Why it was sent down</Eyebrow>
          <h2 data-rise className={styles.headline}>
            A blessed Book, sent down so that they would
            <span className={styles.script}>reflect.</span>
          </h2>
          <p data-rise dir="rtl" lang="ar" className={styles.arabic}>
            كِتَابٌ أَنزَلْنَاهُ إِلَيْكَ مُبَارَكٌ لِّيَدَّبَّرُوا آيَاتِهِ
          </p>
          <p data-rise className={styles.source}>
            Surah Sad · 38:29
          </p>
        </Beat>

        <Beat>
          <p data-rise className={styles.lead}>
            And about its longest surah, <b>the Prophet ﷺ</b> said:
          </p>
          <p data-rise dir="rtl" lang="ar" className={styles.arabic}>
            اقرءوا سورة البقرة، فإن أخذها بركة، وتركها حسرة
          </p>
          <p data-rise className={styles.quote}>
            &ldquo;Recite Surah al-Baqarah: holding on to it is a blessing, and leaving it is a regret.&rdquo;
          </p>
          <p data-rise className={styles.source}>
            Sahih Muslim
          </p>
          <p data-rise className={styles.next}>
            And that is exactly where you can start
          </p>
        </Beat>

        {/* slide 3: where to start */}
        <StoryStart
          eyebrow="Ready to understand it?"
          headline={
            <>
              Start with
              <span className={styles.script}>al-Baqarah.</span>
            </>
          }
          sub={
            <>
              Its meanings, verse by verse, <strong>in a live tafseer course.</strong>
            </>
          }
          banner={{ src: "/assets/courses/tafsir/banner.jpg", alt: "Quranic Tafseer, Surah al-Baqarah", width: 1672, height: 730 }}
          points={[
            <>What each verse{" "}<b>means</b></>,
            <>How it speaks to{" "}<b>your life</b></>,
            <><b>Reflection,</b>{" "}not just recitation</>,
          ]}
          closing={
            <>
              You&rsquo;ve read it. <b>Now understand it.</b>
            </>
          }
          courseTitle={courseTitle}
          when="Live every Monday · after Isha (PKT)"
        />

        {/* the rest of the course details, over the same scene */}
        <div className={styles.details}>{children}</div>
    </StoryShell>
  );
}
