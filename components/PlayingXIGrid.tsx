import { ReactNode } from 'react';

type PlayingXIGridProps = {
  children: ReactNode;
};

export function PlayingXIGrid({ children }: PlayingXIGridProps) {
  // children will be 11 PlayerSlot elements, we place them in rows
  const slots = Array.isArray(children) ? children : [children];

  return (
    <section className="rounded-2xl border border-[#2B3357] bg-[#151A2E] p-6">
      <h2 className="mb-3 text-xs font-semibold uppercase tracking-wide text-text/70">
        Selected Playing XI
      </h2>

      <div className="flex flex-col gap-y-6">
        <div className="flex justify-center gap-x-3">
          {slots.slice(0, 3)}
        </div>
        <div className="flex justify-center gap-x-3">
          {slots.slice(3, 6)}
        </div>
        <div className="flex justify-center gap-x-3">
          {slots.slice(6, 9)}
        </div>
        <div className="flex justify-center gap-x-6">
          {slots.slice(9, 11)}
        </div>
      </div>
    </section>
  );
}

