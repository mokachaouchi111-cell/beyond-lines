import type { GhostPresence, Story, UserProgress } from "../types";

export function SignalPanel({
  progress,
  selectedStory,
  ghosts,
  currentDifficulty,
}: {
  progress: UserProgress;
  selectedStory?: Story;
  ghosts: GhostPresence[];
  currentDifficulty: string;
}) {
  return (
    <section className="panel signal-panel">
      <div className="signal-panel__header">
        <div>
          <p className="eyebrow">Analysis System</p>
          <h3>تقدم المحلل</h3>
        </div>
        <span className="signal-panel__count">{progress.totalScore}</span>
      </div>

      <div className="signal-grid">
        <article>
          <span>الرتبة</span>
          <strong>{progress.rank}</strong>
        </article>
        <article>
          <span>إجمالي النقاط</span>
          <strong>{progress.totalScore} / 30</strong>
        </article>
        <article>
          <span>القضايا المحللة</span>
          <strong>{progress.completedCases}</strong>
        </article>
        <article>
          <span>المستوى الحالي</span>
          <strong>{currentDifficulty}</strong>
        </article>
        <article>
          <span>متوسط التقييم</span>
          <strong>{progress.averageScore}</strong>
        </article>
        <article>
          <span>المستكشفون النشطون</span>
          <strong>{ghosts.length}</strong>
        </article>
      </div>

      <div className="signal-progress">
        <div className="signal-progress__track">
          <span style={{ width: `${progress.nextRankProgress}%` }} />
        </div>
        <strong>{selectedStory?.title ?? "اختر قضية من الخلاصة"}</strong>
      </div>

      <p className="signal-panel__footnote">
        كل تحليل جيد يرفع رتبتك. استخدم الأدلة، رتب الحدث زمنيًا، ثم اربط النتيجة بسبب واضح لتحصل على نقاط أعلى.
      </p>
    </section>
  );
}
