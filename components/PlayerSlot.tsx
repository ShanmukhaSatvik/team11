import { ReactNode } from 'react';

type PlayerSlotProps = {
  isOver?: boolean;
  label?: string;
  children?: ReactNode;
};

export function PlayerSlot({
  isOver,
  label = 'Drop Player',
  children
}: PlayerSlotProps) {
  const hasContent = !!children;

  return (
    <div
      className={`flex h-[110px] w-[110px] flex-col items-center justify-center rounded-xl border border-dashed bg-[#151A2E] px-2 py-2 text-center text-xs transition-transform duration-150
      ${
        isOver
          ? 'scale-[1.02] border-yellow-400 shadow-[0_0_10px_rgba(255,213,79,0.3)]'
          : 'border-[#2B3357]'
      }`}
    >
      {hasContent ? (
        children
      ) : (
        <div className="flex flex-col items-center gap-1 text-text/50">
          <div className="flex h-8 w-8 items-center justify-center rounded-full border border-border text-lg">
            +
          </div>
          <span className="text-[11px] uppercase tracking-wide">{label}</span>
        </div>
      )}
    </div>
  );
}

