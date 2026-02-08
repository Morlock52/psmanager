"use client";

import { createContext, useContext, useState, useCallback, useRef, ReactNode } from "react";

type AppMode = "idle" | "streaming" | "running" | "success" | "error";

interface AppStateContextType {
  mode: AppMode;
  setMode: (mode: AppMode) => void;
  flashSuccess: () => void;
  flashError: () => void;
}

const AppStateContext = createContext<AppStateContextType>({
  mode: "idle",
  setMode: () => {},
  flashSuccess: () => {},
  flashError: () => {},
});

export function AppStateProvider({ children }: { children: ReactNode }) {
  const [mode, setMode] = useState<AppMode>("idle");
  const flashTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const flashSuccess = useCallback(() => {
    if (flashTimerRef.current) clearTimeout(flashTimerRef.current);
    setMode("success");
    flashTimerRef.current = setTimeout(() => setMode("idle"), 1500);
  }, []);

  const flashError = useCallback(() => {
    if (flashTimerRef.current) clearTimeout(flashTimerRef.current);
    setMode("error");
    flashTimerRef.current = setTimeout(() => setMode("idle"), 1500);
  }, []);

  return (
    <AppStateContext.Provider value={{ mode, setMode, flashSuccess, flashError }}>
      {children}
    </AppStateContext.Provider>
  );
}

export function useAppState() {
  return useContext(AppStateContext);
}
