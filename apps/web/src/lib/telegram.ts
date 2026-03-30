import type { Actor } from "../types";

declare global {
  interface Window {
    Telegram?: {
      WebApp?: {
        initData: string;
        initDataUnsafe?: {
          user?: {
            id: number;
            username?: string;
            first_name?: string;
            last_name?: string;
            language_code?: string;
            is_premium?: boolean;
            photo_url?: string;
          };
        };
        ready: () => void;
        expand: () => void;
      };
    };
  }
}

export function getTelegramInitData(): string {
  return window.Telegram?.WebApp?.initData ?? "";
}

export function initTelegramShell(): void {
  const webApp = window.Telegram?.WebApp;
  if (!webApp) {
    return;
  }
  webApp.ready();
  webApp.expand();
}

export function getFallbackActor(): Actor {
  return {
    id: 0,
    first_name: "Explorer",
    username: "guest",
    last_name: null,
    role: "visitor",
    telegram_status: null,
    language_code: "ar",
    is_premium: false,
    photo_url: null,
  };
}

export function getDevActorOverride(): Actor | null {
  const params = new URLSearchParams(window.location.search);
  if (params.get("dev") !== "architect") {
    return null;
  }
  return {
    id: 999001,
    first_name: "Beyond",
    last_name: "Architect",
    username: "architect",
    role: "architect",
    telegram_status: "developer",
    language_code: "ar",
    is_premium: true,
    photo_url: null,
  };
}

export function getTelegramActorSnapshot(): Partial<Actor> | null {
  const user = window.Telegram?.WebApp?.initDataUnsafe?.user;
  if (!user) {
    return null;
  }

  return {
    id: user.id,
    username: user.username ?? null,
    first_name: user.first_name ?? null,
    last_name: user.last_name ?? null,
    language_code: user.language_code ?? null,
    is_premium: user.is_premium ?? false,
    photo_url: user.photo_url ?? null,
  };
}
