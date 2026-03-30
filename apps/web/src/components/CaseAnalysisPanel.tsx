import { useEffect, useState } from "react";

import type { AnalysisResult, CaseFile, Story } from "../types";

export function CaseAnalysisPanel({
  story,
  caseFile,
  result,
  communityVotes,
  onAnalyze,
  onVoteCommunity,
}: {
  story: Story;
  caseFile: CaseFile;
  result?: AnalysisResult;
  communityVotes: Record<string, number>;
  onAnalyze: (text: string, hypothesisId: string) => void;
  onVoteCommunity: (analysisId: string) => void;
}) {
  const [draft, setDraft] = useState(result?.submittedText ?? "");
  const [hypothesisId, setHypothesisId] = useState(result?.hypothesisId ?? caseFile.hypotheses[0]?.id ?? "");

  useEffect(() => {
    setDraft(result?.submittedText ?? "");
    setHypothesisId(result?.hypothesisId ?? caseFile.hypotheses[0]?.id ?? "");
  }, [caseFile, result, story.slug]);

  return (
    <section className="case-analysis">
      <div className="case-analysis__header">
        <div>
          <p className="eyebrow">Case Engine</p>
          <h3>حلل القضية</h3>
        </div>
        <span className="score-pill">{result ? `${result.score}/10` : caseFile.difficulty}</span>
      </div>

      <div className="case-analysis__evidence">
        {caseFile.evidence.map((evidence) => {
          const matched = result?.matchedEvidence.includes(evidence.label) ?? false;
          return (
            <article key={evidence.id} className={`evidence-card ${matched ? "is-matched" : ""}`}>
              <strong>{evidence.label}</strong>
              <p>{evidence.detail}</p>
            </article>
          );
        })}
      </div>

      <div className="hypothesis-row">
        {caseFile.hypotheses.map((hypothesis) => (
          <button
            key={hypothesis.id}
            type="button"
            className={`hypothesis-chip ${hypothesisId === hypothesis.id ? "is-active" : ""}`}
            onClick={() => setHypothesisId(hypothesis.id)}
          >
            <strong>{hypothesis.label}</strong>
            <span>{hypothesis.angle}</span>
          </button>
        ))}
      </div>

      <label className="analysis-field">
        <span>اكتب تحليلك</span>
        <textarea
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          placeholder="اربط الأدلة، وضح التسلسل الزمني، ثم قدم فرضيتك النهائية."
          rows={5}
        />
      </label>

      <button
        type="button"
        className="danger-button"
        disabled={draft.trim().length < 40 || !hypothesisId}
        onClick={() => onAnalyze(draft, hypothesisId)}
      >
        Analyze Case
      </button>

      <p className="case-analysis__helper">
        التقييم يعتمد على الأدلة، المنطق، عدم التناقض، وربط الأحداث زمنيًا. كل عنصر يضيف إلى مجموعك النهائي.
      </p>

      {result && (
        <section className="analysis-report">
          <div className="analysis-report__header">
            <div>
              <p className="eyebrow">Evaluation</p>
              <h4>نتيجة التحليل</h4>
            </div>
            <strong>{result.score}/10</strong>
          </div>

          <div className="analysis-breakdown">
            <article>
              <span>الأدلة</span>
              <strong>{result.breakdown.evidence}/3</strong>
            </article>
            <article>
              <span>المنطق</span>
              <strong>{result.breakdown.logic}/3</strong>
            </article>
            <article>
              <span>الاتساق</span>
              <strong>{result.breakdown.contradiction}/2</strong>
            </article>
            <article>
              <span>التسلسل</span>
              <strong>{result.breakdown.timeline}/2</strong>
            </article>
          </div>

          <div className="matched-strip">
            {result.matchedEvidence.length ? (
              result.matchedEvidence.map((label) => (
                <span key={label} className="matched-chip">
                  {label}
                </span>
              ))
            ) : (
              <span className="matched-chip">لم يُلتقط أي دليل مباشر بعد</span>
            )}
          </div>

          <div className="feedback-list">
            {result.feedback.map((item) => (
              <article key={item}>{item}</article>
            ))}
          </div>
        </section>
      )}

      <section className="community-analysis">
        <div className="community-analysis__header">
          <div>
            <p className="eyebrow">Collective Analysis</p>
            <h4>تحليلات المجتمع</h4>
          </div>
          <span>{caseFile.community.length}</span>
        </div>
        <div className="community-analysis__list">
          {caseFile.community.map((entry) => (
            <article key={entry.id} className="community-analysis__card">
              <div>
                <strong>{entry.author}</strong>
                <span>{caseFile.hypotheses.find((hypothesis) => hypothesis.id === entry.hypothesisId)?.label ?? "فرضية"}</span>
              </div>
              <p>{entry.summary}</p>
              <button type="button" className="vote-button" onClick={() => onVoteCommunity(entry.id)}>
                صوّت لهذا التحليل
                <strong>{communityVotes[entry.id] ?? entry.votes}</strong>
              </button>
            </article>
          ))}
        </div>
      </section>
    </section>
  );
}
