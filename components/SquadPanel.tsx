import { ReactNode } from "react";

type SquadPanelProps = {
  onAddPlayerClick: () => void;
  children: ReactNode;
};

export function SquadPanel({ onAddPlayerClick, children }: SquadPanelProps) {
  return (
    <section className="w-full rounded-2xl border border-[#2B3357] bg-[#151A2E] p-6 lg:w-[500px] lg:min-h-[400px]">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-xs font-semibold uppercase tracking-wide text-text/70">
          Squad Pool
        </h2>
        <button
          type="button"
          onClick={onAddPlayerClick}
          className="rounded-full bg-accent/90 px-3 py-1 text-[11px] font-semibold uppercase tracking-wide text-black shadow-sm transition hover:bg-accent"
        >
          + Add Player
        </button>
      </div>
      <div className="grid grid-cols-3 gap-4">{children}</div>
    </section>
  );
}
