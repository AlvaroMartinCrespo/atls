import { Loader2 } from "lucide-react";

type AuthLoadingProps = Readonly<{
  label?: string;
}>;

export function AuthLoading({ label = "Cargando…" }: AuthLoadingProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex min-h-dvh w-full items-center justify-center bg-background"
    >
      <div className="flex flex-col items-center gap-3 text-muted-foreground">
        <Loader2 className="size-6 animate-spin text-primary" aria-hidden="true" />
        <span className="text-sm">{label}</span>
      </div>
    </div>
  );
}
