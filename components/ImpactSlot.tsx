import { ReactNode } from 'react';

type ImpactSlotProps = {
  children: ReactNode;
};

export function ImpactSlot({ children }: ImpactSlotProps) {
  return (
    <div className="rounded-2xl border border-[#2B3357] bg-[#151A2E] p-6">
      <h3 className="mb-3 text-xs font-semibold uppercase tracking-wide text-text/70">
        Impact Player
      </h3>
      <div className="flex items-center justify-center">{children}</div>
    </div>
  );
}

