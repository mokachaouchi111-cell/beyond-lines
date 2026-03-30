import type { CommentPulse, Story } from "../types";

function countComments(story: Story, pulses: CommentPulse[]) {
  return pulses.filter((pulse) => pulse.role === "archivist" || pulse.role === "architect").length;
}

function HeartIcon({ filled }: { filled: boolean }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path
        d="M12 20.5 4.9 13.9A4.8 4.8 0 0 1 11.7 7l.3.3.3-.3a4.8 4.8 0 0 1 6.8 6.8L12 20.5Z"
        fill={filled ? "currentColor" : "none"}
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function CommentIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path
        d="M7 18.2 3.8 20l.8-3.4A7.8 7.8 0 1 1 19.8 12 7.8 7.8 0 0 1 7 18.2Z"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function FeedBrowser({
  stories,
  selectedStory,
  storyPulses,
  likedSlugs,
  onSelect,
  onToggleLike,
}: {
  stories: Story[];
  selectedStory?: Story;
  storyPulses: Record<string, CommentPulse[]>;
  likedSlugs: string[];
  onSelect: (story: Story) => void;
  onToggleLike: (story: Story) => void;
}) {
  return (
    <section className="feed-browser">
      <div className="stories-strip panel">
        <div className="stories-strip__header">
          <p className="eyebrow">Stories</p>
          <span>استكشف الملفات السريعة</span>
        </div>
        <div className="stories-strip__rail">
          {stories.map((story) => (
            <button
              key={story.slug}
              type="button"
              className={`story-bubble ${selectedStory?.slug === story.slug ? "is-active" : ""}`}
              onClick={() => onSelect(story)}
            >
              <span className="story-bubble__ring" style={{ background: `linear-gradient(135deg, ${story.orb_color}, rgba(255,255,255,0.8))` }}>
                <img src={`/assets/${story.artifact_asset}`} alt={story.artifact_label} />
              </span>
              <strong>{story.title}</strong>
            </button>
          ))}
        </div>
      </div>

      <div className="feed-stack">
        {stories.map((story) => {
          const pulses = storyPulses[story.slug] ?? [];
          const ageHours = (Date.now() - new Date(story.created_at).getTime()) / 36e5;
          const recencyLabel = ageHours <= 24 ? "جديد" : ageHours <= 24 * 7 ? "متداول" : "أرشيف";
          const isLiked = likedSlugs.includes(story.slug);
          const likeCount = (story.estimated_minutes * 9) + (story.is_published ? 18 : 4) + (isLiked ? 1 : 0);
          const commentCount = countComments(story, pulses);

          return (
            <article
              key={story.slug}
              className={`feed-card panel ${selectedStory?.slug === story.slug ? "is-selected" : ""}`}
              onClick={() => onSelect(story)}
            >
              <div className="feed-card__top">
                <div className="feed-card__identity">
                  <img src={`/assets/${story.artifact_asset}`} alt={story.artifact_label} />
                  <div>
                    <strong>{story.title}</strong>
                    <span>{story.era}</span>
                  </div>
                </div>
                <span className={`feed-card__badge ${story.is_published ? "is-live" : ""}`}>{recencyLabel}</span>
              </div>

              <div
                className="feed-card__cover"
                style={{
                  backgroundImage: `linear-gradient(180deg, rgba(9, 18, 30, 0.2), rgba(9, 18, 30, 0.72)), url(/assets/${story.backdrop_asset})`,
                }}
              >
                <div className="feed-card__cover-orb" style={{ background: story.orb_color }} />
                <div className="feed-card__cover-copy">
                  <span>{story.category}</span>
                  <h3>{story.teaser}</h3>
                </div>
              </div>

              <p className="feed-card__summary">{story.summary}</p>

              <div className="feed-card__actions">
                <button
                  type="button"
                  className={`feed-action ${isLiked ? "is-liked" : ""}`}
                  onClick={(event) => {
                    event.stopPropagation();
                    onToggleLike(story);
                  }}
                >
                  <HeartIcon filled={isLiked} />
                  <span>{likeCount}</span>
                </button>
                <button
                  type="button"
                  className="feed-action"
                  onClick={(event) => {
                    event.stopPropagation();
                    onSelect(story);
                  }}
                >
                  <CommentIcon />
                  <span>{commentCount}</span>
                </button>
              </div>

              <div className="feed-card__stats">
                <span>{commentCount} تعليقات</span>
                <span>{story.estimated_minutes} دقائق</span>
                <span>{story.puzzle_kind === "visual" ? "لغز بصري" : "إيقاعي"}</span>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
