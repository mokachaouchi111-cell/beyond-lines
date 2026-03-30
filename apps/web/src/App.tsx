import { useEffect, useMemo, useState } from "react";

import { AdminWorkbench } from "./components/AdminWorkbench";
import { AmbiencePulse } from "./components/AmbiencePulse";
import { ArchitectFab } from "./components/ArchitectFab";
import { FeedBrowser } from "./components/FeedBrowser";
import { ProfilePanel } from "./components/ProfilePanel";
import { SignalPanel } from "./components/SignalPanel";
import { StoryInspector } from "./components/StoryInspector";
import { buildUserProgress, evaluateCase, getCaseFile, getNextRankLabel } from "./lib/analysis";
import { connectPresence, createSession, fetchAdminStories, fetchPulses, fetchStories, unlockStory } from "./lib/api";
import { getDevActorOverride, getFallbackActor, getTelegramActorSnapshot, getTelegramInitData, initTelegramShell } from "./lib/telegram";
import type { Actor, AnalysisResult, CommentPulse, GhostPresence, Story } from "./types";

const levelOrder = ["all", "Beginner", "Advanced", "Expert"] as const;

function upsertStory(collection: Story[], next: Story): Story[] {
  const index = collection.findIndex((story) => story.slug === next.slug);
  if (index === -1) {
    return [next, ...collection];
  }
  return collection.map((story) => (story.slug === next.slug ? next : story));
}

export default function App() {
  const [stories, setStories] = useState<Story[]>([]);
  const [selectedStory, setSelectedStory] = useState<Story | undefined>(undefined);
  const [unlockedSlugs, setUnlockedSlugs] = useState<string[]>([]);
  const [likedSlugs, setLikedSlugs] = useState<string[]>([]);
  const [analysisBySlug, setAnalysisBySlug] = useState<Record<string, AnalysisResult>>({});
  const [communityVoteMap, setCommunityVoteMap] = useState<Record<string, number>>({});
  const [actor, setActor] = useState<Actor>(getFallbackActor());
  const [ghosts, setGhosts] = useState<GhostPresence[]>([]);
  const [mode, setMode] = useState<"explore" | "admin">("explore");
  const [showProfile, setShowProfile] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [selectedLevel, setSelectedLevel] = useState<(typeof levelOrder)[number]>("all");
  const [showArchitectPulse, setShowArchitectPulse] = useState(false);
  const [storyPulseMap, setStoryPulseMap] = useState<Record<string, CommentPulse[]>>({});
  const initData = useMemo(() => getTelegramInitData(), []);

  useEffect(() => {
    initTelegramShell();
    fetchStories().then((loaded) => {
      setStories(loaded);
      setSelectedStory(loaded[0]);
    });
  }, []);

  useEffect(() => {
    if (!initData) {
      const devActor = getDevActorOverride();
      if (devActor) {
        setActor(devActor);
        return;
      }
      const snapshot = getTelegramActorSnapshot();
      if (snapshot) {
        setActor((current) => ({ ...current, ...snapshot }));
      }
      return;
    }
    createSession(initData)
      .then((session) => {
        const snapshot = getTelegramActorSnapshot();
        setActor({ ...session.actor, ...(snapshot ?? {}) });
      })
      .catch(() => setActor(getFallbackActor()));
  }, [initData]);

  useEffect(() => {
    if (actor.role !== "architect") {
      return;
    }
    setShowArchitectPulse(true);
    const timer = window.setTimeout(() => setShowArchitectPulse(false), 3200);
    return () => window.clearTimeout(timer);
  }, [actor.role]);

  useEffect(() => {
    const clientId = `${actor.id || "guest"}-${Math.random().toString(36).slice(2, 8)}`;
    const socket = connectPresence(clientId, (nextGhosts) => {
      setGhosts(nextGhosts.filter((ghost) => ghost.id !== clientId));
    });

    if (!socket) {
      return;
    }

    const timer = window.setInterval(() => {
      if (socket.readyState !== WebSocket.OPEN) {
        return;
      }
      socket.send(
        JSON.stringify({
          id: clientId,
          label: actor.first_name ?? "Ghost",
          story_slug: selectedStory?.slug ?? null,
          x: Math.sin(Date.now() / 900) * 1.8,
          y: Math.cos(Date.now() / 1100) * 1.2,
          z: Math.sin(Date.now() / 700) * 1.4,
        }),
      );
    }, 1200);

    return () => {
      window.clearInterval(timer);
      socket.close();
    };
  }, [actor.first_name, actor.id, selectedStory?.slug]);

  useEffect(() => {
    if (actor.role !== "architect") {
      return;
    }
    fetchAdminStories(initData || "dev-architect").then(setStories).catch(() => undefined);
  }, [actor.role, initData]);

  useEffect(() => {
    if (!selectedStory) {
      return;
    }
    fetchPulses(selectedStory.slug)
      .then((nextPulses) => {
        setStoryPulseMap((current) => ({ ...current, [selectedStory.slug]: nextPulses }));
      })
      .catch(() => undefined);
  }, [selectedStory?.slug]);

  useEffect(() => {
    stories.forEach((story) => {
      if (storyPulseMap[story.slug]) {
        return;
      }
      fetchPulses(story.slug)
        .then((nextPulses) => {
          setStoryPulseMap((current) => ({ ...current, [story.slug]: nextPulses }));
        })
        .catch(() => undefined);
    });
  }, [stories, storyPulseMap]);

  const categories = useMemo(() => ["all", ...Array.from(new Set(stories.map((story) => story.category)))], [stories]);

  const visibleStories = useMemo(
    () =>
      stories.filter((story) => {
        const level = getCaseFile(story.slug).difficulty;
        const categoryMatches = selectedCategory === "all" || story.category === selectedCategory;
        const levelMatches = selectedLevel === "all" || level === selectedLevel;
        return categoryMatches && levelMatches;
      }),
    [selectedCategory, selectedLevel, stories],
  );

  useEffect(() => {
    if (!visibleStories.length) {
      setSelectedStory(undefined);
      return;
    }
    if (!selectedStory || !visibleStories.some((story) => story.slug === selectedStory.slug)) {
      setSelectedStory(visibleStories[0]);
    }
  }, [selectedStory, visibleStories]);

  const activeAmbience = selectedStory?.ambience ?? "mystery";
  const isUnlocked = selectedStory ? unlockedSlugs.includes(selectedStory.slug) : false;
  const selectedCaseFile = getCaseFile(selectedStory?.slug ?? "");
  const selectedAnalysis = selectedStory ? analysisBySlug[selectedStory.slug] : undefined;
  const progress = useMemo(() => buildUserProgress(analysisBySlug), [analysisBySlug]);
  const nextRankLabel = getNextRankLabel(progress.rank);

  const selectedCommunityVotes = useMemo(() => {
    if (!selectedStory) {
      return {};
    }
    return Object.fromEntries(
      getCaseFile(selectedStory.slug).community.map((entry) => [
        entry.id,
        communityVoteMap[`${selectedStory.slug}:${entry.id}`] ?? entry.votes,
      ]),
    );
  }, [communityVoteMap, selectedStory]);

  const handleUnlock = async (pattern: number[]) => {
    if (!selectedStory) {
      return { solved: false, message: "اختر قصة أولًا." };
    }
    const result = await unlockStory(selectedStory.slug, pattern);
    if (result.solved) {
      setUnlockedSlugs((current) => Array.from(new Set([...current, selectedStory.slug])));
    }
    return result;
  };

  const handleAnalyze = (text: string, hypothesisId: string) => {
    if (!selectedStory) {
      return;
    }
    const result = evaluateCase(selectedStory, text, hypothesisId);
    setAnalysisBySlug((current) => ({ ...current, [selectedStory.slug]: result }));
  };

  return (
    <div className={`app-shell app-shell--feed ambience-${activeAmbience}`}>
      {showArchitectPulse && (
        <div className="architect-flash">
          <div className="architect-flash__panel">
            <p className="eyebrow">Architect Access</p>
            <strong>مرحبًا بك أيها المعماري، الأرشيف بانتظار لمستك</strong>
          </div>
        </div>
      )}

      <header className="topbar topbar--feed">
        <div>
          <p className="eyebrow">Beyond Lines</p>
          <h1>تحقيقات Beyond Lines</h1>
        </div>
        <nav className="topbar__actions">
          <button type="button" className={mode === "explore" ? "active" : ""} onClick={() => setMode("explore")}>
            Home
          </button>
          <button type="button" onClick={() => setShowProfile(true)}>
            Profile
          </button>
          <span className="actor-chip">{actor.role === "architect" ? "Architect" : "Archivist"}</span>
        </nav>
      </header>

      <section className="panel system-bar">
        <div>
          <p className="eyebrow">Case Progress</p>
          <h3>{progress.rank}</h3>
        </div>
        <div className="system-bar__stats">
          <article>
            <span>Score</span>
            <strong>{progress.totalScore}</strong>
          </article>
          <article>
            <span>Completed</span>
            <strong>{progress.completedCases}</strong>
          </article>
          <article>
            <span>Average</span>
            <strong>{progress.averageScore}</strong>
          </article>
        </div>
        <div className="system-bar__progress">
          <div className="system-bar__track">
            <span style={{ width: `${progress.nextRankProgress}%` }} />
          </div>
          <p>الترقية التالية: {nextRankLabel}</p>
        </div>
      </section>

      <section className="feed-filterbar panel">
        <div>
          <p className="eyebrow">For You</p>
          <div className="filter-chip-row">
            {categories.map((category) => (
              <button
                key={category}
                type="button"
                className={`filter-chip ${selectedCategory === category ? "is-active" : ""}`}
                onClick={() => setSelectedCategory(category)}
              >
                {category}
              </button>
            ))}
          </div>
        </div>
        <div>
          <p className="eyebrow">Levels</p>
          <div className="filter-chip-row">
            {levelOrder.map((level) => (
              <button
                key={level}
                type="button"
                className={`filter-chip ${selectedLevel === level ? "is-active" : ""}`}
                onClick={() => setSelectedLevel(level)}
              >
                {level === "all" ? "الكل" : level}
              </button>
            ))}
          </div>
        </div>
      </section>

      <main className="feed-layout">
        <aside className="feed-layout__left">
          <AmbiencePulse ambience={activeAmbience} />
          <SignalPanel
            progress={progress}
            selectedStory={selectedStory}
            ghosts={ghosts}
            currentDifficulty={selectedCaseFile.difficulty}
          />
        </aside>

        <section className="feed-layout__center">
          <FeedBrowser
            stories={visibleStories}
            selectedStory={selectedStory}
            storyPulses={storyPulseMap}
            likedSlugs={likedSlugs}
            onSelect={(story) => setSelectedStory(story)}
            onToggleLike={(story) => {
              setLikedSlugs((current) =>
                current.includes(story.slug) ? current.filter((slug) => slug !== story.slug) : [...current, story.slug],
              );
            }}
          />
        </section>

        <aside className="feed-layout__right">
          <StoryInspector
            story={selectedStory}
            caseFile={selectedCaseFile}
            analysisResult={selectedAnalysis}
            communityVotes={selectedCommunityVotes}
            isUnlocked={isUnlocked}
            onUnlock={handleUnlock}
            onAnalyze={handleAnalyze}
            onVoteCommunity={(analysisId) => {
              if (!selectedStory) {
                return;
              }
              setCommunityVoteMap((current) => {
                const key = `${selectedStory.slug}:${analysisId}`;
                return { ...current, [key]: (current[key] ?? (selectedCommunityVotes[analysisId] ?? 0)) + 1 };
              });
            }}
          />
        </aside>
      </main>

      {actor.role === "architect" && (
        <ArchitectFab
          active={mode === "admin"}
          onClick={() => setMode((current) => (current === "admin" ? "explore" : "admin"))}
        />
      )}

      {mode === "admin" && actor.role === "architect" && (
        <AdminWorkbench
          initData={initData || "dev-architect"}
          stories={stories}
          onStorySaved={(story) => {
            setStories((current) => upsertStory(current, story));
            setSelectedStory(story);
          }}
        />
      )}

      {showProfile && (
        <ProfilePanel
          actor={actor}
          progress={progress}
          likedCount={likedSlugs.length}
          unlockedCount={unlockedSlugs.length}
          currentStory={selectedStory}
          onClose={() => setShowProfile(false)}
        />
      )}
    </div>
  );
}
