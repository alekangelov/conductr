export default function About() {
  return (
    <div className="flex h-full items-center justify-center p-8">
      <div className="flex flex-col items-center gap-6 max-w-sm text-center">
        <span
          className="bg-foreground rounded-lg size-16"
          role="img"
          aria-label="Conductr Logo"
        />

        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-bold tracking-tight">Conductr</h1>
          <p className="text-sm text-muted-foreground">Version 0.1.0</p>
        </div>

        <p className="text-sm text-muted-foreground leading-relaxed">
          Conductr is an open-source AI agent orchestration platform. Build,
          manage, and run crews of AI agents — all from your desktop.
        </p>

        <div className="w-full h-px bg-border" />

        <div className="flex flex-col gap-1 text-xs text-muted-foreground">
          <span>Built with Tauri · React Router · Base UI · Love</span>
          <span>© {new Date().getFullYear()} Alek Angelov</span>
        </div>
      </div>
    </div>
  );
}
