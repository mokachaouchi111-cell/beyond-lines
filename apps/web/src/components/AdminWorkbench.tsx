import { useEffect, useMemo, useState } from "react";

import { fetchIdeaThreads, fetchInsights, fetchPublishPreview, saveStory } from "../lib/api";
import type { IdeaThread, PublishPreview, Story, StoryInsight } from "../types";

const blankPreview: PublishPreview = {
  story_slug: "",
  caption: "اختر قصة من اليسار لتوليد مقدمة النشر.",
  deep_link: "https://t.me/your_bot/archive",
};

export function AdminWorkbench({
  initData,
  stories,
  onStorySaved,
}: {
  initData: string;
  stories: Story[];
  onStorySaved: (story: Story) => void;
}) {
  const [selectedSlug, setSelectedSlug] = useState<string>(stories[0]?.slug ?? "");
  const [draft, setDraft] = useState<Story | null>(stories[0] ?? null);
  const [insights, setInsights] = useState<StoryInsight[]>([]);
  const [ideaThreads, setIdeaThreads] = useState<IdeaThread[]>([]);
  const [preview, setPreview] = useState<PublishPreview>(blankPreview);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setSelectedSlug(stories[0]?.slug ?? "");
  }, [stories]);

  useEffect(() => {
    const next = stories.find((story) => story.slug === selectedSlug) ?? null;
    setDraft(next ? { ...next } : null);
  }, [selectedSlug, stories]);

  useEffect(() => {
    fetchInsights(initData).then(setInsights).catch(() => undefined);
    fetchIdeaThreads().then(setIdeaThreads).catch(() => undefined);
  }, [initData]);

  const topInsight = useMemo(() => insights[0], [insights]);

  if (!draft) {
    return (
      <section className="panel admin-workbench">
        <h2>Architect Suite</h2>
        <p>لا توجد قصص بعد.</p>
      </section>
    );
  }

  const updateField = <K extends keyof Story>(field: K, value: Story[K]) => {
    setDraft((current) => (current ? { ...current, [field]: value } : current));
  };

  const handleSave = async () => {
    if (!draft) {
      return;
    }
    setBusy(true);
    try {
      const saved = await saveStory(initData || "dev-architect", draft);
      onStorySaved(saved);
    } finally {
      setBusy(false);
    }
  };

  const handlePreview = async () => {
    if (!draft) {
      return;
    }
    try {
      setPreview(await fetchPublishPreview(initData || "dev-architect", draft.slug));
    } catch {
      setPreview({
        story_slug: draft.slug,
        caption: `ملف جديد من Beyond Lines\n\n${draft.title}\n${draft.teaser}\n\nادخل الأرشيف لاكتشاف ما وراء السطور.`,
        deep_link: `https://t.me/your_bot/archive?startapp=${draft.slug}`,
      });
    }
  };

  return (
    <section className="panel admin-workbench">
      <div className="admin-workbench__header">
        <div>
          <p className="eyebrow">Architect Suite</p>
          <h2>لوحة هندسة الكون</h2>
        </div>
        <select value={selectedSlug} onChange={(event) => setSelectedSlug(event.target.value)}>
          {stories.map((story) => (
            <option value={story.slug} key={story.slug}>
              {story.title}
            </option>
          ))}
        </select>
      </div>

      <div className="admin-grid">
        <div className="admin-card">
          <label>
            العنوان
            <input value={draft.title} onChange={(event) => updateField("title", event.target.value)} />
          </label>
          <label>
            الفئة
            <select value={draft.category} onChange={(event) => updateField("category", event.target.value)}>
              <option value="signals">Signals</option>
              <option value="history">History</option>
              <option value="mechanics">Mechanics</option>
              <option value="mystery">Mystery</option>
            </select>
          </label>
          <label>
            العنقود
            <input value={draft.cluster_key} onChange={(event) => updateField("cluster_key", event.target.value)} />
          </label>
          <label>
            نوع الشفرة
            <select value={draft.puzzle_kind} onChange={(event) => updateField("puzzle_kind", event.target.value as Story["puzzle_kind"])}>
              <option value="visual">Visual</option>
              <option value="rhythm">Rhythm</option>
            </select>
          </label>
          <label>
            مكتشف الخيط
            <input value={draft.discoverer_name ?? ""} onChange={(event) => updateField("discoverer_name", event.target.value || null)} />
          </label>
          <label>
            التلميح
            <textarea value={draft.teaser} onChange={(event) => updateField("teaser", event.target.value)} rows={3} />
          </label>
          <label>
            الملخص
            <textarea value={draft.summary} onChange={(event) => updateField("summary", event.target.value)} rows={4} />
          </label>
        </div>

        <div className="admin-card">
          <p className="eyebrow">Architect's Canvas</p>
          <div className="admin-inline-fields">
            <label>
              X
              <input value={draft.space_x} onChange={(event) => updateField("space_x", Number(event.target.value))} />
            </label>
            <label>
              Y
              <input value={draft.space_y} onChange={(event) => updateField("space_y", Number(event.target.value))} />
            </label>
          </div>
          <div className="admin-inline-fields">
            <label>
              Z
              <input value={draft.space_z} onChange={(event) => updateField("space_z", Number(event.target.value))} />
            </label>
            <label>
              زمن القراءة
              <input value={draft.estimated_minutes} onChange={(event) => updateField("estimated_minutes", Number(event.target.value))} />
            </label>
          </div>
          <label>
            النص الكامل
            <textarea value={draft.body_markdown} onChange={(event) => updateField("body_markdown", event.target.value)} rows={10} />
          </label>
          <div className="admin-inline-fields">
            <label>
              اللون
              <input value={draft.orb_color} onChange={(event) => updateField("orb_color", event.target.value)} />
            </label>
            <label>
              الأجواء
              <input value={draft.ambience} onChange={(event) => updateField("ambience", event.target.value as Story["ambience"])} />
            </label>
          </div>
          <div className="admin-inline-fields">
            <label>
              الأثر
              <input value={draft.artifact_label} onChange={(event) => updateField("artifact_label", event.target.value)} />
            </label>
            <label>
              النموذج
              <input value={draft.artifact_model} onChange={(event) => updateField("artifact_model", event.target.value)} />
            </label>
          </div>
          <div className="admin-inline-fields">
            <label>
              asset
              <input value={draft.artifact_asset} onChange={(event) => updateField("artifact_asset", event.target.value)} />
            </label>
            <label>
              backdrop
              <input value={draft.backdrop_asset} onChange={(event) => updateField("backdrop_asset", event.target.value)} />
            </label>
          </div>
          <div className="architect-preview">
            <div className="architect-preview__orb" style={{ background: draft.orb_color }} />
            <div>
              <strong>{draft.title}</strong>
              <p>
                {draft.space_x.toFixed(1)} / {draft.space_y.toFixed(1)} / {draft.space_z.toFixed(1)}
              </p>
            </div>
          </div>
        </div>

        <div className="admin-card">
          <p className="eyebrow">Insight Room</p>
          {topInsight ? (
            <div className="insight-stack">
              <article>
                <span>الأطول بقاءً</span>
                <strong>{topInsight.title}</strong>
              </article>
              <article>
                <span>متوسط فك الشفرة</span>
                <strong>{topInsight.average_unlock_seconds} ث</strong>
              </article>
              <article>
                <span>معدل الإكمال</span>
                <strong>{Math.round(topInsight.completion_rate * 100)}%</strong>
              </article>
            </div>
          ) : (
            <p>سيظهر تحليل التفاعل هنا عند توفر البيانات.</p>
          )}

          <p className="eyebrow">Community Threads</p>
          <div className="thread-list">
            {ideaThreads.slice(0, 3).map((thread) => (
              <article key={thread.id} className={`thread-card ${thread.is_accepted ? "is-accepted" : ""}`}>
                <strong>{thread.author_label}</strong>
                <p>{thread.body}</p>
              </article>
            ))}
          </div>

          <p className="eyebrow">Publication Preview</p>
          <button type="button" className="golden-feather-button" onClick={handlePreview}>
            <span className="golden-feather-button__icon" />
            الريشة الذهبية للنشر
          </button>
          <pre className="publish-preview">{preview.caption}</pre>
          <a href={preview.deep_link} target="_blank" rel="noreferrer">
            {preview.deep_link}
          </a>
        </div>
      </div>

      <div className="admin-actions">
        <button type="button" className="ghost-button" onClick={() => updateField("is_published", !draft.is_published)}>
          {draft.is_published ? "تحويل إلى Draft" : "نشر القصة"}
        </button>
        <button type="button" className="primary-button" onClick={handleSave} disabled={busy}>
          {busy ? "جاري الحفظ..." : "حفظ التعديلات"}
        </button>
      </div>
    </section>
  );
}
