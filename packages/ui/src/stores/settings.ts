import { invoke } from "@tauri-apps/api/core";
import { create } from "zustand";
import { commands } from "@conductr/bindings";

// ─── Types ────────────────────────────────────────────────────────────────────

export type OllamaModel = {
  id: string;
  name: string;
  category:
    | "chat"
    | "embedding"
    | "vision"
    | "code"
    | "image"
    | "thinking"
    | "other";
};

export type ZoomLevel = "small" | "default" | "large";

export type StoreState = {
  appearance: {
    theme: "light" | "dark" | "system";
    zoomLevel: ZoomLevel;
  };
  providers: {
    openai: { apiKey: string; enabled: boolean };
    anthropic: { apiKey: string; enabled: boolean };
    ollama: { baseUrl: string; models: OllamaModel[]; enabled: boolean };
  };
};

type SettingsStore = StoreState & {
  setAppearance: (appearance: Partial<StoreState["appearance"]>) => void;
  setProviders: (providers: Partial<StoreState["providers"]>) => void;
  _loadSettings: () => Promise<void>;
};

// ─── Initial state ────────────────────────────────────────────────────────────

const INITIAL_STATE: StoreState = {
  appearance: { theme: "system", zoomLevel: "default" },
  providers: {
    openai: { apiKey: "", enabled: true },
    anthropic: { apiKey: "", enabled: true },
    ollama: { baseUrl: "http://localhost:11434", models: [], enabled: true },
  },
};

// ─── Persistence helpers ──────────────────────────────────────────────────────

const SETTINGS_KEY = "app-settings";

async function loadFromDb(): Promise<StoreState | null> {
  try {
    const raw = await commands.getSetting(SETTINGS_KEY);
    if (!raw) return null;
    if (raw.status !== "ok") return null;
    return JSON.parse(raw.data ?? "{}") as StoreState;
  } catch (e) {
    return null;
  }
}
// ─── Store ────────────────────────────────────────────────────────────────────

export const useSettingsStore = create<SettingsStore>((set) => ({
  ...INITIAL_STATE,

  setAppearance: (appearance) =>
    set((s) => ({ appearance: { ...s.appearance, ...appearance } })),

  setProviders: (providers) =>
    set((s) => ({ providers: { ...s.providers, ...providers } })),

  _loadSettings: async () => {
    const saved = await loadFromDb();
    console.log({ saved });
    if (saved) set(saved);
  },
}));

useSettingsStore.subscribe(async (state) => {
  const { _loadSettings: _, ...settings } = state;
  commands.setSetting(SETTINGS_KEY, JSON.stringify(settings));
});
