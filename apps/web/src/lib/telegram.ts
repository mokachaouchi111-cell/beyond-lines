import type { Actor } from "../types";

declare global {
  interface Window {
    Telegram?: {
      WebApp?: {
        initData: string;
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
    role: "visitor",
    telegram_status: null,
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
    username: "architect",
    role: "architect",
    telegram_status: "developer",
  };
}
