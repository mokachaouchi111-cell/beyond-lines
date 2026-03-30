import type { Actor, Story, UserProgress } from "../types";

function formatDisplayName(actor: Actor) {
  const fullName = [actor.first_name, actor.last_name].filter(Boolean).join(" ").trim();
  return fullName || actor.username || "Archivist";
}

function initialsFor(actor: Actor) {
  const source = formatDisplayName(actor).split(" ").filter(Boolean);
  if (!source.length) {
    return "BL";
  }
  return source
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

function roleLabel(actor: Actor) {
  return actor.role === "architect" ? "Architect" : "Archivist";
}

export function ProfilePanel({
  actor,
  progress,
  likedCount,
  unlockedCount,
  currentStory,
  onClose,
}: {
  actor: Actor;
  progress: UserProgress;
  likedCount: number;
  unlockedCount: number;
  currentStory?: Story;
  onClose: () => void;
}) {
  const displayName = formatDisplayName(actor);
  const handle = actor.username ? `@${actor.username}` : "telegram user";

  return (
    <div className="profile-overlay" onClick={onClose}>
      <aside className="profile-panel panel" onClick={(event) => event.stopPropagation()}>
        <div className="profile-panel__header">
          <div>
            <p className="eyebrow">Telegram Profile</p>
            <h2>ملفك الشخصي</h2>
          </div>
          <button type="button" className="profile-close" onClick={onClose} aria-label="Close profile">
            ×
          </button>
        </div>

        <div className="profile-hero">
          {actor.photo_url ? (
            <img className="profile-avatar" src={actor.photo_url} alt={displayName} />
          ) : (
            <div className="profile-avatar profile-avatar--fallback">{initialsFor(actor)}</div>
          )}
          <div className="profile-hero__copy">
            <strong>{displayName}</strong>
            <span>{handle}</span>
            <div className="profile-badges">
              <span className="profile-badge">{roleLabel(actor)}</span>
              <span className="profile-badge">{progress.rank}</span>
              {actor.is_premium ? <span className="profile-badge is-premium">Telegram Premium</span> : null}
            </div>
          </div>
        </div>

        <div className="profile-grid">
          <article>
            <span>إجمالي النقاط</span>
            <strong>{progress.totalScore}</strong>
          </article>
          <article>
            <span>القضايا المكتملة</span>
            <strong>{progress.completedCases}</strong>
          </article>
          <article>
            <span>الملفات المفتوحة</span>
            <strong>{unlockedCount}</strong>
          </article>
          <article>
            <span>الإعجابات</span>
            <strong>{likedCount}</strong>
          </article>
        </div>

        <section className="profile-section">
          <div className="profile-section__header">
            <p className="eyebrow">Archive Status</p>
            <strong>{progress.rank}</strong>
          </div>
          <div className="profile-progress">
            <span style={{ width: `${progress.nextRankProgress}%` }} />
          </div>
          <p>يتم تحديث هذا التقدم حسب القضايا التي تحللها وجودة استنتاجاتك داخل الأرشيف.</p>
        </section>

        <section className="profile-grid profile-grid--meta">
          <article>
            <span>هوية الحساب</span>
            <strong>{actor.id}</strong>
          </article>
          <article>
            <span>حالة القناة</span>
            <strong>{actor.telegram_status ?? "visitor"}</strong>
          </article>
          <article>
            <span>اللغة</span>
            <strong>{actor.language_code ?? "default"}</strong>
          </article>
          <article>
            <span>الملف الحالي</span>
            <strong>{currentStory?.title ?? "لا يوجد ملف محدد"}</strong>
          </article>
        </section>
      </aside>
    </div>
  );
}
