import { type ReactNode, useEffect, useState } from "react";
import { useSettingsStore } from "@/stores/settings";
import { Spinner } from "./ui/spinner";

type SettingsProviderProps = {
  children: ReactNode;
};

export function SettingsProvider({ children }: SettingsProviderProps) {
  const [isReady, setIsReady] = useState(false);
  const loadSettings = useSettingsStore((state) => state._loadSettings);
  // biome-ignore lint/correctness/useExhaustiveDependencies: <explanation>
  useEffect(() => {
    loadSettings().finally(() => setIsReady(true));
  }, []);

  if (!isReady) {
    return (
      <div className="w-full h-full flex items-center justify-center">
        <Spinner />
      </div>
    );
  }

  return children;
}
