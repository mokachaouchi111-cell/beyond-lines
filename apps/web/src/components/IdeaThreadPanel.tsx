import { useState } from "react";

import type { Actor, IdeaThread } from "../types";

export function IdeaThreadPanel({
  actor,
  threads,
  onSubmit,
}: {
  actor: Actor;
  threads: IdeaThread[];
  onSubmit: (body: string, category: string) => Promise<void>;
}) {
  const [body, setBody] = useState("");
  const [category, setCategory] = useState("mystery");

  return (
    <section className="panel thread-panel">
      <div className="thread-panel__header">
        <div>
          <p className="eyebrow">Idea Threads</p>
          <h3>خيوط الأفكار</h3>
        </div>
        <span className="thread-count">{threads.length}</span>
      </div>

      <div className="thread-list">
        {threads.slice(0, 4).map((thread) => (
          <article key={thread.id} className={`thread-card ${thread.is_accepted ? "is-accepted" : ""}`}>
            <strong>{thread.author_label}</strong>
            <p>{thread.body}</p>
          </article>
        ))}
      </div>

      {actor.role !== "architect" && (
        <div className="thread-form">
          <textarea value={body} onChange={(event) => setBody(event.target.value)} rows={3} placeholder="اقترح خيط فكرة جديدًا للمشرفين..." />
          <div className="thread-form__actions">
            <select value={category} onChange={(event) => setCategory(event.target.value)}>
              <option value="mystery">غموض</option>
              <option value="history">تاريخ</option>
              <option value="mechanics">آثار تقنية</option>
            </select>
            <button
              type="button"
              className="ghost-button"
              onClick={async () => {
                const trimmed = body.trim();
                if (!trimmed) {
                  return;
                }
                await onSubmit(trimmed, category);
                setBody("");
              }}
            >
              إرسال الخيط
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
