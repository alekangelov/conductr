import { commands, type Team } from "@conductr/bindings";
import { Button } from "@conductr/ui/components/ui/button.js";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@conductr/ui/components/ui/dialog.js";
import { Input } from "@conductr/ui/components/ui/input.js";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@conductr/ui/components/ui/table.js";
import {
  Add01Icon,
  Delete02Icon,
  UserMultiple02Icon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { toast } from "sonner";

// ─── Create Crew Dialog ───────────────────────────────────────────────────────

function CreateCrewDialog({ onCreated }: { onCreated: (team: Team) => void }) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: { preventDefault(): void }) {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) return;

    setLoading(true);
    const result = await commands.createTeam(trimmed);
    setLoading(false);

    if (result.status === "error") {
      toast.error(`Failed to create crew: ${result.error}`);
      return;
    }

    toast.success(`Crew "${trimmed}" created.`);
    onCreated(result.data);
    setName("");
    setOpen(false);
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={<Button />}>
        <HugeiconsIcon icon={Add01Icon} size={14} />
        New crew
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Create a new crew</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <Input
            autoFocus
            placeholder="e.g. Engineering, Marketing…"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          <DialogFooter showCloseButton>
            <Button type="submit" disabled={!name.trim() || loading}>
              Create
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function Crews() {
  const navigate = useNavigate();
  const [teams, setTeams] = useState<Team[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    commands.listTeams().then((result) => {
      if (result.status === "ok") setTeams(result.data);
      else toast.error(`Failed to load crews: ${result.error}`);
      setLoading(false);
    });
  }, []);

  async function handleDelete(e: React.MouseEvent, team: Team) {
    e.stopPropagation();
    const result = await commands.deleteTeam(team.id);
    if (result.status === "error") {
      toast.error(`Failed to delete crew: ${result.error}`);
      return;
    }
    toast.success(`Crew "${team.name}" deleted.`);
    setTeams((prev) => prev.filter((t) => t.id !== team.id));
  }

  return (
    <div className="flex flex-col h-full">
      <div className="px-6 py-5 border-b flex items-center justify-between">
        <div>
          <h1 className="text-lg font-semibold">Crews</h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            Manage your AI agent teams.
          </p>
        </div>
        <CreateCrewDialog
          onCreated={(team) => setTeams((prev) => [...prev, team])}
        />
      </div>

      <div className="flex-1 overflow-auto">
        {loading ? (
          <p className="text-sm text-muted-foreground">Loading…</p>
        ) : teams.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full gap-3 text-center">
            <HugeiconsIcon
              icon={UserMultiple02Icon}
              size={32}
              className="text-muted-foreground"
            />
            <div>
              <p className="text-sm font-medium">No crews yet</p>
              <p className="text-xs text-muted-foreground mt-0.5">
                Create your first crew to get started.
              </p>
            </div>
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Created</TableHead>
                <TableHead className="w-10" />
              </TableRow>
            </TableHeader>
            <TableBody>
              {teams.map((team) => (
                <TableRow
                  key={team.id}
                  className="cursor-pointer"
                  onClick={() => navigate(`/crews/${team.id}`)}
                >
                  <TableCell className="font-medium">{team.name}</TableCell>
                  <TableCell className="text-muted-foreground">
                    {new Date(team.created_at).toLocaleDateString()}
                  </TableCell>
                  <TableCell>
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      onClick={(e) => handleDelete(e, team)}
                      aria-label={`Delete ${team.name}`}
                    >
                      <HugeiconsIcon icon={Delete02Icon} size={16} />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </div>
    </div>
  );
}
