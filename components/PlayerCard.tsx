import { Player } from '../lib/types';

type PlayerCardProps = {
  player: Player;
  isDragging?: boolean;
  onRemove?: () => void;
};

export function PlayerCard({ player, isDragging, onRemove }: PlayerCardProps) {
  return (
    <div
      className={`relative flex flex-col items-center rounded-2xl border border-border bg-card/90 px-3 py-4 text-center shadow-sm transition
      ${isDragging ? 'border-accent shadow-glow-card scale-[1.03]' : 'hover:border-accent/60 hover:shadow-glow-card hover:scale-[1.02]'}
      `}
    >
      {onRemove && (
        <button
          type="button"
          className="absolute right-1 top-1 flex h-5 w-5 cursor-pointer items-center justify-center rounded-full bg-red-500 text-xs font-semibold text-white hover:bg-red-600"
          onClick={(e) => {
            e.stopPropagation();
            e.preventDefault();
            onRemove();
          }}
          onMouseDown={(e) => {
            e.stopPropagation();
          }}
          onTouchStart={(e) => {
            e.stopPropagation();
          }}
        >
          X
        </button>
      )}
      <div className="relative mb-2 h-14 w-14 overflow-hidden rounded-full border border-border bg-[#0F1628]">
        {player.image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={player.image}
            alt={player.name}
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-xs text-text/60">
            {player.name.charAt(0).toUpperCase()}
          </div>
        )}
      </div>
      <div className="text-xs font-medium text-text/90">{player.name}</div>
    </div>
  );
}

