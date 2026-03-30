import { useMemo, useState } from "react";

import type { Actor, CommentPulse, Story } from "../types";

function pulseOpacity(createdAt: string, role: string) {
  if (role === "architect") {
    return 1;
  }
  const ageHours = (Date.now() - new Date(createdAt).getTime()) / 36e5;
  return Math.max(0.28, 1 - ageHours / 48);
}

export function CommentPulsePanel({
  actor,
  story,
  pulses,
  onSubmit,
}: {
  actor: Actor;
  story?: Story;
  pulses: CommentPulse[];
  onSubmit: (body: string, intensity: number) => Promise<void>;
}) {
  const [body, setBody] = useState("");
  const [intensity, setIntensity] = useState(3);

  const visiblePulses = useMemo(
    () =>
      pulses.filter((pulse) => {
        if (pulse.role === "architect") {
          return true;
        }
        const ageHours = (Date.now() - new Date(pulse.created_at).getTime()) / 36e5;
        return ageHours <= 48;
      }),
    [pulses],
  );

  if (!story) {
    return (
      <section className="panel pulse-panel">
        <p className="eyebrow">Comment Pulses</p>
        <h3>نبضات التعليقات</h3>
        <p>اختر قصة أولًا لتظهر نبضات الأرشيف الخاصة بها.</p>
      </section>
    );
  }

  const actorTitle = actor.role === "architect" ? "Architect" : "Archivist";

  return (
    <section className="panel pulse-panel">
      <div className="pulse-panel__header">
        <div>
          <p className="eyebrow">Comment Pulses</p>
          <h3>نبضات التعليقات</h3>
        </div>
        <span className={`pulse-role pulse-role--${actor.role === "architect" ? "architect" : "archivist"}`}>{actorTitle}</span>
      </div>

      <div className="pulse-list">
        {visiblePulses.length ? (
          visiblePulses.map((pulse) => (
            <article
              key={pulse.id}
              className={`pulse-card pulse-card--${pulse.role}`}
              style={{ opacity: pulseOpacity(pulse.created_at, pulse.role) }}
            >
              <div className="pulse-card__top">
                <strong>{pulse.author_label}</strong>
                <span>{"•".repeat(Math.max(1, pulse.intensity))}</span>
              </div>
              <p>{pulse.body}</p>
            </article>
          ))
        ) : (
          <p className="pulse-panel__empty">النبضات القديمة تلاشت. ابدأ نبضة جديدة لهذا الملف.</p>
        )}
      </div>

      <div className="pulse-form">
        <textarea value={body} onChange={(event) => setBody(event.target.value)} rows={3} placeholder="أرسل نبضتك حول الملف أو النظرية..." />
        <div className="pulse-form__actions">
          <label>
            الشدة
            <input type="range" min="1" max="5" value={intensity} onChange={(event) => setIntensity(Number(event.target.value))} />
          </label>
          <button
            type="button"
            className="primary-button"
            onClick={async () => {
              const trimmed = body.trim();
              if (!trimmed) {
                return;
              }
              await onSubmit(trimmed, intensity);
              setBody("");
              setIntensity(3);
            }}
          >
            إرسال النبضة
          </button>
        </div>
      </div>
    </section>
  );
}
