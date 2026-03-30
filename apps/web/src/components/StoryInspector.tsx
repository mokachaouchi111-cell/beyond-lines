import { useEffect, useState } from "react";

import { CaseAnalysisPanel } from "./CaseAnalysisPanel";
import { ChronoLock } from "./ChronoLock";
import type { AnalysisResult, CaseFile, Story } from "../types";

function renderMarkdown(body: string) {
  return body.split("\n").map((line, index) => {
    const trimmed = line.trim();
    if (!trimmed) {
      return <div key={index} className="story-body__spacer" />;
    }
    if (trimmed.startsWith("## ")) {
      return <h3 key={index}>{trimmed.replace("## ", "")}</h3>;
    }
    return <p key={index}>{trimmed}</p>;
  });
}

function ReadingProof({ story, unlocked }: { story: Story; unlocked: boolean }) {
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [scrollProgress, setScrollProgress] = useState(0);

  useEffect(() => {
    setElapsedSeconds(0);
    setScrollProgress(0);
  }, [story.slug, unlocked]);

  useEffect(() => {
    if (!unlocked) {
      return;
    }
    const timer = window.setInterval(() => setElapsedSeconds((value) => value + 1), 1000);
    return () => window.clearInterval(timer);
  }, [unlocked, story.slug]);

  const expectedSeconds = Math.max(story.estimated_minutes * 25, 25);
  const proof = Math.min(100, Math.round((elapsedSeconds / expectedSeconds) * 60 + scrollProgress * 0.4));
  const status = proof >= 90 ? "قراءة موثقة" : proof >= 55 ? "قراءة متأنية" : "تصفح سريع";

  return (
    <section className="reading-proof">
      <div className="reading-proof__header">
        <div>
          <p className="eyebrow">Reading Proof</p>
          <h3>{status}</h3>
        </div>
        <strong>{proof}%</strong>
      </div>
      <div className="reading-proof__bar">
        <span style={{ width: `${proof}%` }} />
      </div>
      <p>يُحتسب إثبات القراءة من زمن القراءة الفعلي مع وصولك إلى نهاية السرد داخل الملف.</p>
      <div
        className="story-scroll story-body"
        onScroll={(event) => {
          const element = event.currentTarget;
          const maxScroll = Math.max(element.scrollHeight - element.clientHeight, 1);
          setScrollProgress(Math.round((element.scrollTop / maxScroll) * 100));
        }}
      >
        {renderMarkdown(story.body_markdown)}
      </div>
      <blockquote className="story-quote">{story.theory_prompt}</blockquote>
    </section>
  );
}

export function StoryInspector({
  story,
  caseFile,
  analysisResult,
  communityVotes,
  isUnlocked,
  onUnlock,
  onAnalyze,
  onVoteCommunity,
}: {
  story?: Story;
  caseFile: CaseFile;
  analysisResult?: AnalysisResult;
  communityVotes: Record<string, number>;
  isUnlocked: boolean;
  onUnlock: (pattern: number[]) => Promise<{ solved: boolean; message: string }>;
  onAnalyze: (text: string, hypothesisId: string) => void;
  onVoteCommunity: (analysisId: string) => void;
}) {
  if (!story) {
    return (
      <section className="panel inspector inspector--empty">
        <p className="eyebrow">Story Viewer</p>
        <h2>اختر منشورًا من الخلاصة</h2>
        <p>عند تحديد أي ملف من الوسط، ستظهر هنا تفاصيله الكاملة مع فك الشفرة والقراءة والتحليل.</p>
      </section>
    );
  }

  return (
    <section
      className="panel inspector inspector--story"
      style={{
        backgroundImage: `linear-gradient(rgba(8, 14, 24, 0.9), rgba(8, 14, 24, 0.92)), url(/assets/${story.backdrop_asset})`,
      }}
    >
      <div className="inspector__header">
        <div>
          <p className="eyebrow">{story.era}</p>
          <h2>{story.title}</h2>
        </div>
        <span className={`status-chip ${story.is_published ? "is-live" : "is-draft"}`}>
          {story.is_published ? "Live" : "Draft"}
        </span>
      </div>

      <p className="inspector__teaser">{story.teaser}</p>

      <div className="artifact-strip">
        <img src={`/assets/${story.artifact_asset}`} alt={story.artifact_label} />
        <div>
          <span>Artifact Bound</span>
          <strong>{story.artifact_label}</strong>
        </div>
      </div>

      <div className="meta-grid">
        <article>
          <span>المستوى</span>
          <strong>{caseFile.difficulty}</strong>
        </article>
        <article>
          <span>آلية الفتح</span>
          <strong>{story.puzzle_kind === "visual" ? "لغز بصري" : "إيقاع زمني"}</strong>
        </article>
        <article>
          <span>أفضل نتيجة</span>
          <strong>{analysisResult ? `${analysisResult.score}/10` : "ابدأ التحليل"}</strong>
        </article>
      </div>

      <p>{story.summary}</p>

      {!isUnlocked ? (
        <ChronoLock storySlug={story.slug} hint={story.hint_prompt} onSubmit={onUnlock} />
      ) : (
        <>
          <ReadingProof story={story} unlocked={isUnlocked} />
          <CaseAnalysisPanel
            story={story}
            caseFile={caseFile}
            result={analysisResult}
            communityVotes={communityVotes}
            onAnalyze={onAnalyze}
            onVoteCommunity={onVoteCommunity}
          />
        </>
      )}
    </section>
  );
}
