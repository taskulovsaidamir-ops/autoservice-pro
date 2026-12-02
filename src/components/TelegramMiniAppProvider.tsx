"use client";

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useSyncExternalStore,
  type ReactNode,
} from "react";

export interface TelegramUserInfo {
  id: number;
  first_name?: string;
  last_name?: string;
  username?: string;
}

interface TelegramWebAppInstance {
  initData?: string;
  initDataUnsafe?: {
    user?: TelegramUserInfo;
  };
  ready?: () => void;
  expand?: () => void;
  colorScheme?: "light" | "dark";
  platform?: string;
  safeAreaInset?: {
    top?: number;
    bottom?: number;
  };
}

declare global {
  interface Window {
    Telegram?: {
      WebApp?: TelegramWebAppInstance;
    };
  }
}

interface TelegramMiniAppContextValue {
  isTelegram: boolean;
  initData: string;
  user: TelegramUserInfo | null;
}

const TelegramMiniAppContext = createContext<TelegramMiniAppContextValue>({
  isTelegram: false,
  initData: "",
  user: null,
});

function getSnapshot(): TelegramWebAppInstance | null {
  if (typeof window === "undefined") return null;
  const tg = window.Telegram?.WebApp;
  if (!tg) return null;
  const hasRealContext =
    Boolean(tg.initData) ||
    Boolean(tg.initDataUnsafe?.user) ||
    (Boolean(tg.platform) && tg.platform !== "unknown");
  return hasRealContext ? tg : null;
}

function subscribe(onStoreChange: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  const timer = window.setInterval(onStoreChange, 400);
  window.setTimeout(() => window.clearInterval(timer), 4000);
  window.addEventListener("focus", onStoreChange);
  return () => {
    window.clearInterval(timer);
    window.removeEventListener("focus", onStoreChange);
  };
}

export function TelegramMiniAppProvider({ children }: { children: ReactNode }) {
  const tg = useSyncExternalStore(subscribe, getSnapshot, () => null);

  useEffect(() => {
    if (!tg) return;
    tg.ready?.();
    tg.expand?.();

    const root = document.documentElement;
    const topInset = tg.safeAreaInset?.top ?? 0;
    const bottomInset = tg.safeAreaInset?.bottom ?? 0;
    root.style.setProperty("--tg-safe-top", `${topInset}px`);
    root.style.setProperty("--tg-safe-bottom", `${bottomInset}px`);
  }, [tg]);

  const value = useMemo<TelegramMiniAppContextValue>(
    () => ({
      isTelegram: Boolean(tg),
      initData: tg?.initData ?? "",
      user: tg?.initDataUnsafe?.user ?? null,
    }),
    [tg]
  );

  return (
    <TelegramMiniAppContext.Provider value={value}>
      {children}
    </TelegramMiniAppContext.Provider>
  );
}

export function useTelegramMiniApp() {
  return useContext(TelegramMiniAppContext);
}
