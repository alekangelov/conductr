import { Button } from "@conductr/ui/components/ui/button.js";
import { Input } from "@conductr/ui/components/ui/input.js";
import { Switch } from "@conductr/ui/components/ui/switch.js";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@conductr/ui/components/ui/select.js";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@conductr/ui/components/ui/tabs.js";
import {
  type OllamaModel,
  useSettingsStore,
  type ZoomLevel,
} from "@conductr/ui/stores/settings.js";
import {
  Add01Icon,
  AiBrain01Icon,
  AiCloudIcon,
  ComputerDesk01Icon,
  CpuIcon,
  Delete02Icon,
  FloppyDiskIcon,
  Moon02Icon,
  PaintBrushIcon,
  Plug01Icon,
  Sun01Icon,
  ViewIcon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useRef, useState } from "react";
import { toast } from "sonner";

// ─── Constants ────────────────────────────────────────────────────────────────

const MODEL_CATEGORIES: OllamaModel["category"][] = [
  "chat",
  "embedding",
  "vision",
  "code",
  "image",
  "thinking",
  "other",
];

// ─── Shared primitives ────────────────────────────────────────────────────────

function Field({
  id,
  label,
  icon,
  children,
}: {
  id?: string;
  label: string;
  icon?: React.ComponentProps<typeof HugeiconsIcon>["icon"];
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <label
        htmlFor={id}
        className="text-sm font-medium flex items-center gap-1.5"
      >
        {icon && (
          <HugeiconsIcon
            icon={icon}
            size={13}
            className="text-muted-foreground"
          />
        )}
        {label}
      </label>
      {children}
    </div>
  );
}

function ApiKeyInput({
  id,
  value,
  onChange,
  placeholder,
}: {
  id: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
}) {
  const inputRef = useRef<HTMLInputElement>(null);

  function toggleVisibility() {
    if (!inputRef.current) return;
    inputRef.current.type =
      inputRef.current.type === "password" ? "text" : "password";
  }

  return (
    <div className="relative">
      <Input
        ref={inputRef}
        id={id}
        type="password"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder ?? "sk-..."}
        className="pr-9"
      />
      <button
        type="button"
        onClick={toggleVisibility}
        className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
        aria-label="Toggle visibility"
      >
        <HugeiconsIcon icon={ViewIcon} size={16} />
      </button>
    </div>
  );
}

// ─── Provider section ─────────────────────────────────────────────────────────

function ProviderSection({
  title,
  description,
  icon,
  enabled,
  onToggle,
  children,
}: {
  title: string;
  description: string;
  icon: React.ComponentProps<typeof HugeiconsIcon>["icon"];
  enabled: boolean;
  onToggle: (enabled: boolean) => void;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-start justify-between gap-2.5">
        <div className="flex items-start gap-2.5">
          <div className="mt-0.5 text-muted-foreground">
            <HugeiconsIcon icon={icon} size={16} />
          </div>
          <div>
            <h3 className="text-sm font-semibold">{title}</h3>
            <p className="text-xs text-muted-foreground mt-0.5">{description}</p>
          </div>
        </div>
        <Switch checked={enabled} onCheckedChange={onToggle} />
      </div>
      {enabled && children}
    </div>
  );
}

// ─── Ollama model row ─────────────────────────────────────────────────────────

function OllamaModelRow({
  model,
  onUpdate,
  onRemove,
  onPaste,
}: {
  model: OllamaModel;
  onUpdate: (updates: Partial<OllamaModel>) => void;
  onRemove: () => void;
  onPaste: (e: React.ClipboardEvent<HTMLInputElement>) => void;
}) {
  return (
    <div className="flex items-center gap-2">
      <Input
        value={model.name}
        onChange={(e) => onUpdate({ name: e.target.value })}
        placeholder="llama3.2"
        className="flex-1"
        aria-label="Model name"
        onPaste={onPaste}
      />
      <Select
        value={model.category}
        onValueChange={(value) =>
          onUpdate({ category: value as OllamaModel["category"] })
        }
      >
        <SelectTrigger className="w-32" aria-label="Model category">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectGroup>
            {MODEL_CATEGORIES.map((cat) => (
              <SelectItem key={cat} value={cat}>
                {cat}
              </SelectItem>
            ))}
          </SelectGroup>
        </SelectContent>
      </Select>
      <Button
        variant="ghost"
        size="icon-sm"
        onClick={onRemove}
        aria-label="Remove model"
      >
        <HugeiconsIcon icon={Delete02Icon} size={16} />
      </Button>
    </div>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

const ZOOM_OPTIONS: { value: ZoomLevel; label: string }[] = [
  { value: "small", label: "Small" },
  { value: "default", label: "Default" },
  { value: "large", label: "Large" },
];

export default function Settings() {
  const { providers, setProviders, appearance, setAppearance } =
    useSettingsStore();

  const [draft, setDraft] = useState<typeof providers>(providers);

  function patch(fields: Partial<typeof providers>) {
    setDraft((prev) => ({ ...prev, ...fields }));
  }

  function handleSave() {
    toast.success("Settings saved.");
    setProviders(draft);
  }

  function handleAddModel() {
    const newModel: OllamaModel = {
      id: crypto.randomUUID(),
      name: "",
      category: "other",
    };
    setDraft((prev) => ({
      ...prev,
      ollama: { ...prev.ollama, models: [...prev.ollama.models, newModel] },
    }));
  }

  function updateOllamaModel(id: string, updates: Partial<OllamaModel>) {
    setDraft((prev) => ({
      ...prev,
      ollama: {
        ...prev.ollama,
        models: prev.ollama.models.map((m) =>
          m.id === id ? { ...m, ...updates } : m,
        ),
      },
    }));
  }

  function removeOllamaModel(id: string) {
    setDraft((prev) => ({
      ...prev,
      ollama: {
        ...prev.ollama,
        models: prev.ollama.models.filter((m) => m.id !== id),
      },
    }));
  }

  function setZoomLevel(value: ZoomLevel) {
    setAppearance({ zoomLevel: value });
  }

  const themes = [
    {
      value: "system",
      label: (
        <>
          <HugeiconsIcon icon={ComputerDesk01Icon} size={14} />
          System
        </>
      ),
    },
    {
      value: "light",
      label: (
        <>
          <HugeiconsIcon icon={Sun01Icon} size={14} />
          Light
        </>
      ),
    },
    {
      value: "dark",
      label: (
        <>
          <HugeiconsIcon icon={Moon02Icon} size={14} />
          Dark
        </>
      ),
    },
  ];

  return (
    <div className="flex flex-col h-full">
      <div className="px-6 py-5 border-b">
        <h1 className="text-lg font-semibold">Settings</h1>
        <p className="text-sm text-muted-foreground mt-0.5">
          Manage your AI provider connections.
        </p>
      </div>

      <Tabs
        defaultValue="providers"
        className="flex-1 overflow-hidden flex flex-col"
      >
        <div className="px-6 pt-4">
          <TabsList variant="line">
            <TabsTrigger value="providers">
              <HugeiconsIcon icon={Plug01Icon} size={14} />
              Providers
            </TabsTrigger>
            <TabsTrigger value="appearance">
              <HugeiconsIcon icon={PaintBrushIcon} size={14} />
              Appearance
            </TabsTrigger>
          </TabsList>
        </div>

        <TabsContent
          value="providers"
          className="flex-1 overflow-y-auto flex flex-col"
        >
          <div className="flex flex-col gap-8 px-6 py-6 max-w-xl flex-1">
            <ProviderSection
              title="OpenAI"
              description="GPT models and embeddings."
              icon={AiCloudIcon}
              enabled={draft.openai.enabled}
              onToggle={(v) => patch({ openai: { ...draft.openai, enabled: v } })}
            >
              <Field id="openai-api-key" label="API Key">
                <ApiKeyInput
                  id="openai-api-key"
                  value={draft.openai.apiKey}
                  onChange={(v) =>
                    patch({ openai: { ...draft.openai, apiKey: v } })
                  }
                  placeholder="sk-..."
                />
              </Field>
            </ProviderSection>

            <ProviderSection
              title="Anthropic"
              description="Claude models."
              icon={AiBrain01Icon}
              enabled={draft.anthropic.enabled}
              onToggle={(v) => patch({ anthropic: { ...draft.anthropic, enabled: v } })}
            >
              <Field id="anthropic-api-key" label="API Key">
                <ApiKeyInput
                  id="anthropic-api-key"
                  value={draft.anthropic.apiKey}
                  onChange={(v) =>
                    patch({ anthropic: { ...draft.anthropic, apiKey: v } })
                  }
                  placeholder="sk-ant-..."
                />
              </Field>
            </ProviderSection>

            <ProviderSection
              title="Ollama"
              description="Local Ollama instance."
              icon={CpuIcon}
              enabled={draft.ollama.enabled}
              onToggle={(v) => patch({ ollama: { ...draft.ollama, enabled: v } })}
            >
              <Field id="ollama-base-url" label="Base URL">
                <Input
                  id="ollama-base-url"
                  value={draft.ollama.baseUrl}
                  onChange={(e) =>
                    patch({
                      ollama: { ...draft.ollama, baseUrl: e.target.value },
                    })
                  }
                  placeholder="http://localhost:11434"
                />
              </Field>

              <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">Models</span>
                  <Button variant="outline" size="sm" onClick={handleAddModel}>
                    <HugeiconsIcon icon={Add01Icon} size={14} />
                    Add model
                  </Button>
                </div>

                {draft.ollama.models.length === 0 ? (
                  <p className="text-xs text-muted-foreground py-1">
                    No models configured yet.
                  </p>
                ) : (
                  <div className="flex flex-col gap-2">
                    {draft.ollama.models.map((model) => (
                      <OllamaModelRow
                        key={model.id}
                        model={model}
                        onUpdate={(updates) =>
                          updateOllamaModel(model.id, updates)
                        }
                        onRemove={() => removeOllamaModel(model.id)}
                        onPaste={(e) => {
                          // split pasted text by newlines, spaces or commas and add each as a new model
                          const pastedText = e.clipboardData.getData("text");
                          const modelNames = pastedText
                            .split(/[\n\s,]+/)
                            .filter(Boolean);
                          if (modelNames.length === 0) return;

                          e.preventDefault();
                          modelNames.forEach((name) => {
                            const newModel: OllamaModel = {
                              id: crypto.randomUUID(),
                              name,
                              category: "other",
                            };
                            setDraft((prev) => ({
                              ...prev,
                              ollama: {
                                ...prev.ollama,
                                models: [...prev.ollama.models, newModel],
                              },
                            }));
                          });
                        }}
                      />
                    ))}
                  </div>
                )}
              </div>
            </ProviderSection>
          </div>

          <div className="px-6 py-4 border-t mt-auto">
            <Button onClick={handleSave}>
              <HugeiconsIcon icon={FloppyDiskIcon} size={14} />
              Save
            </Button>
          </div>
        </TabsContent>

        <TabsContent value="appearance" className="flex-1 overflow-y-auto">
          <div className="flex flex-col gap-8 px-6 py-6 max-w-xl">
            <Field id="theme" label="Theme">
              <Select
                defaultValue={appearance.theme}
                onValueChange={(v) =>
                  setAppearance({ theme: v as typeof appearance.theme })
                }
                items={themes}
              >
                <SelectTrigger id="theme">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {themes.map(({ value, label }) => (
                    <SelectItem key={value} value={value}>
                      {label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>

            <Field label="Zoom Level">
              <div className="flex gap-2">
                {ZOOM_OPTIONS.map(({ value, label }) => (
                  <button
                    key={value}
                    type="button"
                    onClick={() => setZoomLevel(value)}
                    className={`flex-1 rounded-md border px-3 py-2 text-sm transition-colors ${
                      appearance.zoomLevel === value
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-input bg-background hover:bg-accent hover:text-accent-foreground"
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </Field>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
