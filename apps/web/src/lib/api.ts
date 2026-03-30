import { fallbackIdeaThreads, fallbackInsights, fallbackPulses, fallbackStories } from "../data/fallback";
import type { Actor, CommentPulse, GhostPresence, IdeaThread, PublishPreview, Story, StoryInsight } from "../types";

const API_URL = import.meta.env.VITE_API_URL ?? "http://127.0.0.1:8000";

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API_URL}${path}`, {
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers ?? {}),
    },
    ...init,
  });

  if (!response.ok) {
    throw new Error(`Request failed: ${response.status}`);
  }

  return (await response.json()) as T;
}

export async function fetchStories(): Promise<Story[]> {
  try {
    return await request<Story[]>("/api/stories");
  } catch {
    return fallbackStories;
  }
}

export async function unlockStory(slug: string, pattern: number[]): Promise<{ solved: boolean; message: string }> {
  try {
    return await request(`/api/stories/${slug}/unlock`, {
      method: "POST",
      body: JSON.stringify({ pattern }),
    });
  } catch {
    const story = fallbackStories.find((item) => item.slug === slug);
    const solved = JSON.stringify(story?.puzzle_target ?? []) === JSON.stringify(pattern);
    return {
      solved,
      message: solved ? "تمت مزامنة الخيوط الزمنية. يمكنك الآن قراءة الملف الكامل." : "الترتيب لا يزال مشوشاً. أعد معايرة الحلقات.",
    };
  }
}

export async function createSession(initData: string): Promise<{ actor: Actor; verified: boolean }> {
  return request("/api/session/telegram", {
    method: "POST",
    body: JSON.stringify({ init_data: initData }),
  });
}

export async function fetchAdminStories(initData: string): Promise<Story[]> {
  try {
    return await request<Story[]>("/api/admin/stories", {
      headers: { "X-Telegram-Init-Data": initData },
    });
  } catch {
    return fallbackStories;
  }
}

export async function saveStory(initData: string, story: Story): Promise<Story> {
  return request<Story>(`/api/admin/stories/${story.slug}`, {
    method: "PUT",
    headers: { "X-Telegram-Init-Data": initData },
    body: JSON.stringify({
      ...story,
      puzzle_target: story.puzzle_target ?? [0, 0, 0],
    }),
  });
}

export async function createStory(initData: string, story: Story): Promise<Story> {
  return request<Story>("/api/admin/post_story", {
    method: "POST",
    headers: { "X-Telegram-Init-Data": initData },
    body: JSON.stringify({
      ...story,
      puzzle_target: story.puzzle_target ?? [0, 0, 0],
    }),
  });
}

export async function fetchInsights(initData: string): Promise<StoryInsight[]> {
  try {
    return await request<StoryInsight[]>("/api/admin/insights", {
      headers: { "X-Telegram-Init-Data": initData },
    });
  } catch {
    return fallbackInsights;
  }
}

export async function fetchPublishPreview(initData: string, slug: string): Promise<PublishPreview> {
  return request<PublishPreview>(`/api/admin/publish/${slug}`, {
    method: "POST",
    headers: { "X-Telegram-Init-Data": initData },
  });
}

export async function fetchPulses(slug: string): Promise<CommentPulse[]> {
  try {
    return await request<CommentPulse[]>(`/api/stories/${slug}/pulses`);
  } catch {
    return fallbackPulses[slug as keyof typeof fallbackPulses] ?? [];
  }
}

export async function createPulse(slug: string, pulse: Omit<CommentPulse, "id" | "created_at">): Promise<CommentPulse> {
  try {
    return await request<CommentPulse>(`/api/stories/${slug}/pulses`, {
      method: "POST",
      body: JSON.stringify(pulse),
    });
  } catch {
    return {
      id: Date.now(),
      created_at: new Date().toISOString(),
      ...pulse,
    };
  }
}

export async function fetchIdeaThreads(): Promise<IdeaThread[]> {
  try {
    return await request<IdeaThread[]>("/api/idea-threads");
  } catch {
    return fallbackIdeaThreads;
  }
}

export async function createIdeaThread(payload: Omit<IdeaThread, "id" | "created_at" | "is_accepted">): Promise<IdeaThread> {
  try {
    return await request<IdeaThread>("/api/idea-threads", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  } catch {
    return {
      id: Date.now(),
      is_accepted: false,
      created_at: new Date().toISOString(),
      ...payload,
    };
  }
}

export function connectPresence(
  clientId: string,
  onMessage: (ghosts: GhostPresence[]) => void,
): WebSocket | null {
  try {
    const websocketBase = API_URL.replace(/^http/, "ws");
    const socket = new WebSocket(`${websocketBase}/api/presence/ws?id=${clientId}`);
    socket.onmessage = (event) => {
      const payload = JSON.parse(event.data) as { kind: string; ghosts: GhostPresence[] };
      onMessage(payload.ghosts ?? []);
    };
    return socket;
  } catch {
    return null;
  }
}
