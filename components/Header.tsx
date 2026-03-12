type HeaderProps = {
  onReset: () => void;
};

export function Header({ onReset }: HeaderProps) {
  return (
    <header className="flex items-center justify-between border-b border-border bg-[#0D1323] px-4 py-3 sm:px-8">
      <div className="text-lg font-semibold tracking-[0.2em] uppercase text-accent">
        Team11
      </div>
      <button
        type="button"
        onClick={onReset}
        className="rounded-full border border-border bg-transparent px-3 py-1 text-xs font-medium uppercase tracking-wide text-text/80 transition hover:border-accent hover:text-accent"
      >
        Reset
      </button>
    </header>
  );
}

