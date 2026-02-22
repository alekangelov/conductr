import {
  commands,
  type Agent,
  type Edge as DbEdge,
  type ModelInfo,
} from "@conductr/bindings";
import { Badge } from "@conductr/ui/components/ui/badge.js";
import { Button } from "@conductr/ui/components/ui/button.js";
import { Input } from "@conductr/ui/components/ui/input.js";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@conductr/ui/components/ui/select.js";
import { Slider } from "@conductr/ui/components/ui/slider.js";
import { Textarea } from "@conductr/ui/components/ui/textarea.js";
import {
  Add01Icon,
  ArrowLeft01Icon,
  Cancel01Icon,
  Delete02Icon,
  FloppyDiskIcon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  Background,
  Controls,
  Handle,
  MiniMap,
  Position,
  ReactFlow,
  addEdge,
  useEdgesState,
  useNodesState,
  type Connection,
  type Edge,
  type Node,
  type NodeProps,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router";
import { toast } from "sonner";

// ─── Personality config ────────────────────────────────────────────────────────

type PersonalityKey =
  | "talkative"
  | "technical"
  | "risk_averse"
  | "creative"
  | "chaotic"
  | "impulsive"
  | "sarcastic";

type PersonalityData = Record<PersonalityKey, number>;

const PERSONALITY_SLIDERS: { key: PersonalityKey; label: string }[] = [
  { key: "talkative", label: "Talkative" },
  { key: "technical", label: "Technical" },
  { key: "risk_averse", label: "Risk Averse" },
  { key: "creative", label: "Creative" },
  { key: "chaotic", label: "Chaotic" },
  { key: "impulsive", label: "Impulsive" },
  { key: "sarcastic", label: "Sarcastic" },
];

const DEFAULT_PERSONALITY: PersonalityData = {
  talkative: 50,
  technical: 50,
  risk_averse: 50,
  creative: 50,
  chaotic: 20,
  impulsive: 30,
  sarcastic: 10,
};

function parsePersonality(raw: string): PersonalityData {
  try {
    const parsed = JSON.parse(raw);
    return { ...DEFAULT_PERSONALITY, ...parsed };
  } catch {
    return { ...DEFAULT_PERSONALITY };
  }
}

// ─── Color helpers ─────────────────────────────────────────────────────────────

const ROLE_COLORS = [
  "#6366f1",
  "#8b5cf6",
  "#ec4899",
  "#f59e0b",
  "#10b981",
  "#06b6d4",
  "#f97316",
  "#84cc16",
];

function roleColor(role: string): string {
  let hash = 0;
  for (let i = 0; i < role.length; i++)
    hash = role.charCodeAt(i) + ((hash << 5) - hash);
  return ROLE_COLORS[Math.abs(hash) % ROLE_COLORS.length];
}

function initials(name: string): string {
  return name
    .split(" ")
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? "")
    .join("");
}

// ─── Agent node data shape ─────────────────────────────────────────────────────

type AgentNodeData = {
  agent: Agent;
};

// ─── Custom AgentNode ──────────────────────────────────────────────────────────

function AgentNode({ data, selected }: NodeProps<Node<AgentNodeData>>) {
  const { agent } = data;
  const color = roleColor(agent.role);
  const abbr = initials(agent.name);

  return (
    <div
      className={[
        "bg-card border rounded-xl shadow-sm px-4 py-3 w-52 cursor-pointer transition-shadow select-none",
        selected ? "ring-2 shadow-md" : "hover:shadow-md",
      ].join(" ")}
      style={
        selected
          ? { borderColor: color, outline: `2px solid ${color}` }
          : undefined
      }
    >
      <Handle
        type="target"
        position={Position.Top}
        className="!bg-border !w-2 !h-2 !border-0"
      />
      <Handle
        type="source"
        position={Position.Bottom}
        className="!bg-border !w-2 !h-2 !border-0"
      />
      <Handle
        type="target"
        position={Position.Left}
        className="!bg-border !w-2 !h-2 !border-0"
      />
      <Handle
        type="source"
        position={Position.Right}
        className="!bg-border !w-2 !h-2 !border-0"
      />

      <div className="flex items-center gap-2.5">
        <div
          className="size-9 rounded-full flex items-center justify-center text-xs font-bold text-white shrink-0"
          style={{ backgroundColor: color }}
        >
          {abbr || "?"}
        </div>
        <div className="min-w-0">
          <p className="font-semibold text-sm leading-tight truncate">
            {agent.name}
          </p>
          <p className="text-xs text-muted-foreground truncate">{agent.role}</p>
        </div>
      </div>

      <div className="mt-2.5">
        <Badge
          variant="secondary"
          className="text-[10px] font-mono max-w-full truncate"
        >
          {agent.provider} · {agent.model}
        </Badge>
      </div>
    </div>
  );
}

const NODE_TYPES = { agent: AgentNode };

// ─── Agent Panel ───────────────────────────────────────────────────────────────

type PanelState = {
  mode: "create" | "edit";
  agent: Agent | null;
  pendingX: number;
  pendingY: number;
};

function AgentPanel({
  panelState,
  models,
  teamId,
  onClose,
  onSaved,
  onDeleted,
}: {
  panelState: PanelState;
  models: ModelInfo[];
  teamId: number;
  onClose: () => void;
  onSaved: (agent: Agent, isNew: boolean, oldId?: number) => void;
  onDeleted: (agentId: number) => void;
}) {
  const { mode, agent } = panelState;
  const existingPersonality = agent
    ? parsePersonality(agent.personality)
    : { ...DEFAULT_PERSONALITY };

  const [name, setName] = useState(agent?.name ?? "");
  const [role, setRole] = useState(agent?.role ?? "");
  const [model, setModel] = useState(agent?.model ?? "");
  const [provider, setProvider] = useState(agent?.provider ?? "");
  const [soul, setSoul] = useState(agent?.soul ?? "");
  const [personality, setPersonality] = useState<PersonalityData>({
    ...existingPersonality,
  });
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  // biome-ignore lint/correctness/useExhaustiveDependencies: intentional reset on agent change
  useEffect(() => {
    const p = agent
      ? parsePersonality(agent.personality)
      : { ...DEFAULT_PERSONALITY };
    setName(agent?.name ?? "");
    setRole(agent?.role ?? "");
    setModel(agent?.model ?? "");
    setProvider(agent?.provider ?? "");
    setSoul(agent?.soul ?? "");
    setPersonality({ ...p });
  }, [agent?.id, mode]);

  function handleModelChange(value: string | null) {
    if (!value) return;
    setModel(value);
    const found = models.find((m) => m.name === value);
    if (found) setProvider(found.provider);
  }

  async function handleSave() {
    if (!name.trim() || !role.trim() || !model) {
      toast.error("Name, role, and model are required.");
      return;
    }
    setSaving(true);

    if (mode === "edit" && agent) {
      const delResult = await commands.deleteAgent(agent.id);
      if (delResult.status === "error") {
        toast.error(`Failed to update agent: ${delResult.error}`);
        setSaving(false);
        return;
      }
      const createResult = await commands.createAgent({
        team_id: teamId,
        name: name.trim(),
        role: role.trim(),
        x: agent.x,
        y: agent.y,
        model,
        provider,
        personality: JSON.stringify(personality),
        soul: soul.trim() || null,
      });
      setSaving(false);
      if (createResult.status === "error") {
        toast.error(`Failed to update agent: ${createResult.error}`);
        return;
      }
      toast.success("Agent updated.");
      onSaved(createResult.data, false, agent.id);
    } else {
      const createResult = await commands.createAgent({
        team_id: teamId,
        name: name.trim(),
        role: role.trim(),
        x: panelState.pendingX,
        y: panelState.pendingY,
        model,
        provider,
        personality: JSON.stringify(personality),
        soul: soul.trim() || null,
      });
      setSaving(false);
      if (createResult.status === "error") {
        toast.error(`Failed to create agent: ${createResult.error}`);
        return;
      }
      toast.success("Agent created.");
      onSaved(createResult.data, true);
    }
  }

  async function handleDelete() {
    if (!agent) return;
    setDeleting(true);
    const result = await commands.deleteAgent(agent.id);
    setDeleting(false);
    if (result.status === "error") {
      toast.error(`Failed to delete agent: ${result.error}`);
      return;
    }
    toast.success("Agent deleted.");
    onDeleted(agent.id);
  }

  const modelsByProvider = models.reduce<Record<string, ModelInfo[]>>(
    (acc, m) => {
      if (!acc[m.provider]) acc[m.provider] = [];
      acc[m.provider].push(m);
      return acc;
    },
    {},
  );

  return (
    <div className="flex flex-col h-full w-80 border-l bg-card overflow-hidden shrink-0">
      <div className="flex items-center justify-between px-4 py-3 border-b">
        <h2 className="font-semibold text-sm">
          {mode === "create" ? "New Agent" : "Edit Agent"}
        </h2>
        <button
          type="button"
          onClick={onClose}
          className="text-muted-foreground hover:text-foreground transition-colors"
          aria-label="Close panel"
        >
          <HugeiconsIcon icon={Cancel01Icon} size={16} />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-4 py-4 flex flex-col gap-5">
        <section className="flex flex-col gap-3">
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
            Identity
          </p>
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-medium" htmlFor="agent-name">
              Name
            </label>
            <Input
              id="agent-name"
              placeholder="e.g. Alex"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-medium" htmlFor="agent-role">
              Role
            </label>
            <Input
              id="agent-role"
              placeholder="e.g. Head of Engineering"
              value={role}
              onChange={(e) => setRole(e.target.value)}
            />
          </div>
        </section>

        <section className="flex flex-col gap-3">
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
            Model
          </p>
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-medium" htmlFor="agent-model">
              Model
            </label>
            <Select value={model} onValueChange={handleModelChange}>
              <SelectTrigger id="agent-model">
                <SelectValue placeholder="Select a model…" />
              </SelectTrigger>
              <SelectContent>
                {Object.entries(modelsByProvider).map(([prov, provModels]) => (
                  <SelectGroup key={prov}>
                    <SelectLabel>{prov}</SelectLabel>
                    {provModels.map((m) => (
                      <SelectItem key={m.name} value={m.name}>
                        {m.name}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                ))}
                {models.length === 0 && (
                  <SelectItem value="_none" disabled>
                    No models configured
                  </SelectItem>
                )}
              </SelectContent>
            </Select>
          </div>
          {provider && (
            <div className="flex items-center gap-1.5">
              <span className="text-xs text-muted-foreground">Provider:</span>
              <Badge variant="secondary" className="text-xs">
                {provider}
              </Badge>
            </div>
          )}
        </section>

        <section className="flex flex-col gap-3">
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
            Soul
          </p>
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-medium" htmlFor="agent-soul">
              Bio / System Prompt
            </label>
            <Textarea
              id="agent-soul"
              placeholder="Describe this agent's personality, values, and purpose…"
              value={soul}
              onChange={(e) => setSoul(e.target.value)}
              rows={4}
              className="resize-none text-xs"
            />
          </div>
        </section>

        <section className="flex flex-col gap-3">
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
            Personality
          </p>
          {PERSONALITY_SLIDERS.map(({ key, label }) => (
            <div key={key} className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between">
                <label
                  htmlFor={`slider-${key}`}
                  className="text-xs font-medium"
                >
                  {label}
                </label>
                <span className="text-xs text-muted-foreground tabular-nums w-7 text-right">
                  {personality[key]}
                </span>
              </div>
              <Slider
                id={`slider-${key}`}
                value={[personality[key]]}
                min={0}
                max={100}
                step={1}
                onValueChange={(vals) => {
                  const val = Array.isArray(vals) ? vals[0] : vals;
                  setPersonality((prev) => ({
                    ...prev,
                    [key]: val ?? prev[key],
                  }));
                }}
              />
            </div>
          ))}
        </section>
      </div>

      <div className="flex items-center justify-between gap-2 px-4 py-3 border-t">
        {mode === "edit" && (
          <Button
            variant="ghost"
            size="sm"
            onClick={handleDelete}
            disabled={deleting}
            className="text-destructive hover:text-destructive hover:bg-destructive/10"
          >
            <HugeiconsIcon icon={Delete02Icon} size={14} />
            Delete
          </Button>
        )}
        <div className={`flex gap-2 ${mode === "edit" ? "" : "ml-auto"}`}>
          <Button variant="ghost" size="sm" onClick={onClose}>
            Cancel
          </Button>
          <Button size="sm" onClick={handleSave} disabled={saving}>
            <HugeiconsIcon icon={FloppyDiskIcon} size={14} />
            {saving ? "Saving…" : "Save"}
          </Button>
        </div>
      </div>
    </div>
  );
}

// ─── DB Edge ↔ ReactFlow Edge converters ──────────────────────────────────────

function dbEdgeToFlowEdge(e: DbEdge): Edge {
  return {
    id: String(e.id),
    source: String(e.source_agent_id),
    target: String(e.target_agent_id),
    sourceHandle: e.source_handle || null,
    targetHandle: e.target_handle || null,
    label: e.label || undefined,
  };
}

// ─── Agent → ReactFlow Node ────────────────────────────────────────────────────

function agentToNode(agent: Agent): Node<AgentNodeData> {
  return {
    id: String(agent.id),
    type: "agent",
    position: { x: agent.x, y: agent.y },
    data: { agent },
  };
}

function gridPosition(index: number): { x: number; y: number } {
  const cols = 3;
  const col = index % cols;
  const row = Math.floor(index / cols);
  return { x: col * 260 + 60, y: row * 180 + 60 };
}

// ─── Page ──────────────────────────────────────────────────────────────────────

export default function CrewChart() {
  const { id } = useParams<{ id: string }>();
  const teamId = Number(id);
  const navigate = useNavigate();

  const [teamName, setTeamName] = useState<string>("");
  const [models, setModels] = useState<ModelInfo[]>([]);
  const [loading, setLoading] = useState(true);

  const [nodes, setNodes, onNodesChange] = useNodesState<Node<AgentNodeData>>(
    [],
  );
  const [edges, setEdges, onEdgesChange] = useEdgesState<Edge>([]);

  const [panelState, setPanelState] = useState<PanelState | null>(null);

  const agentsRef = useRef<Map<number, Agent>>(new Map());
  // Map from ReactFlow edge id (string) → DB edge id (number)
  const edgeDbIdRef = useRef<Map<string, number>>(new Map());

  useEffect(() => {
    async function load() {
      const [teamsResult, agentsResult, modelsResult, edgesResult] =
        await Promise.all([
          commands.listTeams(),
          commands.listAgents(teamId),
          commands.getModels(),
          commands.listEdges(teamId),
        ]);

      if (teamsResult.status === "ok") {
        const team = teamsResult.data.find((t) => t.id === teamId);
        setTeamName(team?.name ?? "");
      }

      if (modelsResult.status === "ok") setModels(modelsResult.data);

      if (agentsResult.status === "ok") {
        const agents = agentsResult.data;
        agentsRef.current = new Map(agents.map((a) => [a.id, a]));
        setNodes(agents.map(agentToNode));
      } else {
        toast.error(`Failed to load agents: ${agentsResult.error}`);
      }

      if (edgesResult.status === "ok") {
        for (const e of edgesResult.data) {
          edgeDbIdRef.current.set(String(e.id), e.id);
        }
        setEdges(edgesResult.data.map(dbEdgeToFlowEdge));
      } else {
        toast.error(`Failed to load edges: ${edgesResult.error}`);
      }

      setLoading(false);
    }

    load();
  }, [teamId, setNodes, setEdges]);

  const handleEdgesChange = useCallback(
    async (changes: Parameters<typeof onEdgesChange>[0]) => {
      // Delete edges from DB when removed
      for (const change of changes) {
        if (change.type === "remove") {
          const dbId = edgeDbIdRef.current.get(change.id);
          if (dbId !== undefined) {
            edgeDbIdRef.current.delete(change.id);
            await commands.deleteEdge(dbId);
          }
        }
      }
      onEdgesChange(changes);
    },
    [onEdgesChange],
  );

  const onConnect = useCallback(
    async (connection: Connection) => {
      const result = await commands.createEdge({
        team_id: teamId,
        source_agent_id: Number(connection.source),
        target_agent_id: Number(connection.target),
        label: null,
        source_handle: connection.sourceHandle ?? null,
        target_handle: connection.targetHandle ?? null,
      });

      if (result.status === "error") {
        toast.error(`Failed to create connection: ${result.error}`);
        return;
      }

      const dbEdge = result.data;
      const flowEdge = dbEdgeToFlowEdge(dbEdge);
      edgeDbIdRef.current.set(flowEdge.id, dbEdge.id);
      setEdges((eds) => addEdge({ ...connection, id: flowEdge.id }, eds));
    },
    [setEdges, teamId],
  );

  const onNodeDragStop = useCallback(
    async (_: React.MouseEvent, node: Node<AgentNodeData>) => {
      const agent = agentsRef.current.get(Number(node.id));
      if (!agent) return;

      const delResult = await commands.deleteAgent(agent.id);
      if (delResult.status === "error") return;

      const createResult = await commands.createAgent({
        team_id: agent.team_id,
        name: agent.name,
        role: agent.role,
        x: node.position.x,
        y: node.position.y,
        model: agent.model,
        provider: agent.provider,
        personality: agent.personality,
        soul: agent.soul || null,
      });

      if (createResult.status === "ok") {
        const updated = createResult.data;
        agentsRef.current.delete(agent.id);
        agentsRef.current.set(updated.id, updated);

        setNodes((nds) =>
          nds.map((n) =>
            n.id === String(agent.id)
              ? { ...n, id: String(updated.id), data: { agent: updated } }
              : n,
          ),
        );

        // Re-create DB edges that referenced the old agent ID
        setEdges((eds) => {
          const next = eds.map((e) => {
            const oldSource = e.source === String(agent.id);
            const oldTarget = e.target === String(agent.id);
            if (!oldSource && !oldTarget) return e;
            return {
              ...e,
              source: oldSource ? String(updated.id) : e.source,
              target: oldTarget ? String(updated.id) : e.target,
            };
          });

          // Update DB edges for any that changed
          for (const e of next) {
            const dbId = edgeDbIdRef.current.get(e.id);
            if (dbId === undefined) continue;
            const old = eds.find((o) => o.id === e.id);
            if (!old || (old.source === e.source && old.target === e.target))
              continue;
            // Delete old and re-create with new agent IDs
            commands.deleteEdge(dbId).then((delRes) => {
              if (delRes.status === "error") return;
              commands
                .createEdge({
                  team_id: teamId,
                  source_agent_id: Number(e.source),
                  target_agent_id: Number(e.target),
                  label: (e.label as string) ?? null,
                  source_handle: e.sourceHandle ?? null,
                  target_handle: e.targetHandle ?? null,
                })
                .then((createRes) => {
                  if (createRes.status === "ok") {
                    edgeDbIdRef.current.delete(e.id);
                    const newFlow = dbEdgeToFlowEdge(createRes.data);
                    edgeDbIdRef.current.set(newFlow.id, createRes.data.id);
                  }
                });
            });
          }

          return next;
        });
      }
    },
    [setNodes, setEdges, teamId],
  );

  const onNodeClick = useCallback(
    (_: React.MouseEvent, node: Node<AgentNodeData>) => {
      setPanelState({
        mode: "edit",
        agent: node.data.agent,
        pendingX: node.position.x,
        pendingY: node.position.y,
      });
    },
    [],
  );

  function handleAddAgent() {
    const { x, y } = gridPosition(nodes.length);
    setPanelState({ mode: "create", agent: null, pendingX: x, pendingY: y });
  }

  function handleSaved(agent: Agent, isNew: boolean, oldId?: number) {
    if (isNew) {
      agentsRef.current.set(agent.id, agent);
      const newNode: Node<AgentNodeData> = {
        id: String(agent.id),
        type: "agent",
        position: { x: agent.x, y: agent.y },
        data: { agent },
      };
      setNodes((nds) => [...nds, newNode]);
    } else if (oldId !== undefined) {
      agentsRef.current.delete(oldId);
      agentsRef.current.set(agent.id, agent);
      setNodes((nds) =>
        nds.map((n) =>
          n.id === String(oldId)
            ? {
                ...n,
                id: String(agent.id),
                position: { x: agent.x, y: agent.y },
                data: { agent },
              }
            : n,
        ),
      );
      setEdges((eds) =>
        eds.map((e) => ({
          ...e,
          source: e.source === String(oldId) ? String(agent.id) : e.source,
          target: e.target === String(oldId) ? String(agent.id) : e.target,
        })),
      );
    }
    setPanelState(null);
  }

  function handleDeleted(agentId: number) {
    agentsRef.current.delete(agentId);
    setNodes((nds) => nds.filter((n) => n.id !== String(agentId)));
    // DB cascade deletes edges; just clean up local state
    setEdges((eds) => {
      const removed = eds.filter(
        (e) => e.source === String(agentId) || e.target === String(agentId),
      );
      for (const e of removed) edgeDbIdRef.current.delete(e.id);
      return eds.filter(
        (e) => e.source !== String(agentId) && e.target !== String(agentId),
      );
    });
    setPanelState(null);
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full text-sm text-muted-foreground">
        Loading…
      </div>
    );
  }

  return (
    <div className="flex h-full">
      <div className="flex-1 flex flex-col relative">
        {/* Toolbar */}
        <div className="absolute top-3 left-3 z-10 flex items-center gap-2 bg-card/90 backdrop-blur-sm border rounded-lg px-3 py-2 shadow-sm">
          <button
            type="button"
            onClick={() => navigate("/crews")}
            className="text-muted-foreground hover:text-foreground transition-colors"
            aria-label="Back to crews"
          >
            <HugeiconsIcon icon={ArrowLeft01Icon} size={16} />
          </button>
          <div className="w-px h-4 bg-border" />
          <span className="text-sm font-semibold">{teamName}</span>
          <div className="w-px h-4 bg-border" />
          <Button size="sm" onClick={handleAddAgent}>
            <HugeiconsIcon icon={Add01Icon} size={14} />
            Add Agent
          </Button>
        </div>

        <ReactFlow
          nodes={nodes}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={handleEdgesChange}
          onConnect={onConnect}
          onNodeClick={onNodeClick}
          onNodeDragStop={onNodeDragStop}
          nodeTypes={NODE_TYPES}
          fitView
          fitViewOptions={{ padding: 0.2 }}
          minZoom={0.2}
          maxZoom={2}
          className="bg-background"
        >
          <Background gap={20} size={1} />
          <Controls />
          <MiniMap
            nodeColor={(n) => {
              const agent = (n.data as AgentNodeData).agent;
              return roleColor(agent?.role ?? "");
            }}
            maskColor="rgba(0,0,0,0.05)"
          />
        </ReactFlow>

        {nodes.length === 0 && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 pointer-events-none">
            <p className="text-sm text-muted-foreground">No agents yet.</p>
            <p className="text-xs text-muted-foreground">
              Click "Add Agent" to get started.
            </p>
          </div>
        )}
      </div>

      {panelState && (
        <AgentPanel
          panelState={panelState}
          models={models}
          teamId={teamId}
          onClose={() => setPanelState(null)}
          onSaved={handleSaved}
          onDeleted={handleDeleted}
        />
      )}
    </div>
  );
}
