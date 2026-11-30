import type { ReactNode } from "react";

export type AppShellProps = {
  /** The app's name, shown as the page title (h1). */
  title: string;
  children?: ReactNode;
};

/** The empty frame each Sprint 0 app renders until its real navigation is built. */
export function AppShell({ title, children }: AppShellProps) {
  return (
    <div className="min-h-dvh bg-ground text-text">
      <header className="flex h-row items-center gap-smd border-b border-border bg-surface px-md">
        <span aria-hidden className="inline-block size-md rounded-sm bg-accent" />
        <span className="font-sans text-[0.875rem] font-semibold">Cowos</span>
      </header>
      <main className="mx-auto max-w-[1200px] px-md py-lg">
        <h1 className="font-display text-[2rem] leading-[1.15] font-bold">{title}</h1>
        {children}
      </main>
    </div>
  );
}
