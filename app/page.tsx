"use client";

import {
  DndContext,
  DragEndEvent,
  DragOverlay,
  DragStartEvent,
  PointerSensor,
  useSensor,
  useSensors,
  closestCenter,
  useDraggable,
  useDroppable,
} from "@dnd-kit/core";
import { useMemo, useState } from "react";
import { Header } from "../components/Header";
import { PlayerCard } from "../components/PlayerCard";
import { SquadPanel } from "../components/SquadPanel";
import { PlayingXIGrid } from "../components/PlayingXIGrid";
import { PlayerSlot } from "../components/PlayerSlot";
import { ImpactSlot } from "../components/ImpactSlot";
import { AddPlayerModal } from "../components/AddPlayerModal";
import { Player } from "../lib/types";

type DragSource =
  | { type: "squad"; playerId: string }
  | { type: "xi"; index: number }
  | { type: "impact" };

export default function HomePage() {
  const [squadPlayers, setSquadPlayers] = useState<Player[]>([]);
  const [playingXI, setPlayingXI] = useState<(Player | null)[]>(() =>
    new Array(11).fill(null),
  );
  const [impactPlayer, setImpactPlayer] = useState<Player | null>(null);
  const [activeDrag, setActiveDrag] = useState<DragSource | null>(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 6 },
    }),
  );

  const activePlayer = useMemo((): Player | null => {
    if (!activeDrag) return null;
    if (activeDrag.type === "squad") {
      return squadPlayers.find((p) => p.id === activeDrag.playerId) ?? null;
    }
    if (activeDrag.type === "xi") {
      return playingXI[activeDrag.index];
    }
    return impactPlayer;
  }, [activeDrag, impactPlayer, playingXI, squadPlayers]);

  const resetAll = () => {
    setSquadPlayers([]);
    setPlayingXI(new Array(11).fill(null));
    setImpactPlayer(null);
    setActiveDrag(null);
  };

  const handleAddPlayer = ({
    name,
    image,
  }: {
    name: string;
    image: string;
  }) => {
    const newPlayer: Player = {
      id: `p-${Date.now()}`,
      name,
      image,
    };
    setSquadPlayers((prev) => [...prev, newPlayer]);
  };

  const handleDragStart = (event: DragStartEvent) => {
    const data = event.active.data.current as DragSource | undefined;
    if (!data) return;
    setActiveDrag(data);
  };

  const returnToSquad = (player: Player | null) => {
    if (!player) return;
    setSquadPlayers((prev) => {
      if (prev.some((p) => p.id === player.id)) return prev;
      return [...prev, player];
    });
  };

  const removeFromSquad = (playerId: string) => {
    setSquadPlayers((prev) => prev.filter((p) => p.id !== playerId));
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { over } = event;
    if (!activeDrag || !over) {
      setActiveDrag(null);
      return;
    }

    const overId = String(over.id);

    // Squad → XI or XI → XI
    if (overId.startsWith("xi-")) {
      const targetIndex = parseInt(overId.split("-")[1] ?? "0", 10);
      handleDropToXI(targetIndex);
      setActiveDrag(null);
      return;
    }

    // Squad / XI → Impact
    if (overId === "impact") {
      handleDropToImpact();
      setActiveDrag(null);
      return;
    }

    // XI → Squad
    if (overId === "squad-pool" && activeDrag.type === "xi") {
      const fromIndex = activeDrag.index;
      const player = playingXI[fromIndex];
      if (player) {
        setPlayingXI((prev) => {
          const next = [...prev];
          next[fromIndex] = null;
          return next;
        });
        returnToSquad(player);
      }
      setActiveDrag(null);
      return;
    }

    setActiveDrag(null);
  };

  const handleDropToXI = (targetIndex: number) => {
    const source = activeDrag;
    if (!source) return;

    // If target already has a player and we're replacing, return it to squad.
    const outgoing = playingXI[targetIndex];
    if (outgoing) returnToSquad(outgoing);

    if (source.type === "squad") {
      const incoming =
        squadPlayers.find((p) => p.id === source.playerId) ?? null;
      if (!incoming) return;
      removeFromSquad(incoming.id);

      setPlayingXI((prev) => {
        const next = [...prev];
        next[targetIndex] = incoming;
        return next;
      });
      return;
    }

    if (source.type === "impact") {
      const incoming = impactPlayer;
      if (!incoming) return;
      setImpactPlayer(null);
      setPlayingXI((prev) => {
        const next = [...prev];
        next[targetIndex] = incoming;
        return next;
      });
      return;
    }

    if (source.type === "xi") {
      const fromIndex = source.index;
      if (fromIndex === targetIndex) return;
      const fromPlayer = playingXI[fromIndex];
      if (!fromPlayer) return;

      setPlayingXI((prev) => {
        const next = [...prev];
        const toPlayer = next[targetIndex];
        next[targetIndex] = fromPlayer;
        next[fromIndex] = toPlayer ?? null;
        return next;
      });
    }
  };

  const handleDropToImpact = () => {
    const source = activeDrag;
    if (!source) return;

    if (source.type === "squad") {
      const player = squadPlayers.find((p) => p.id === source.playerId) ?? null;
      if (!player) return;
      removeFromSquad(player.id);

      // If impact already has someone, return them to squad
      if (impactPlayer) returnToSquad(impactPlayer);
      setImpactPlayer(player);
    } else if (source.type === "xi") {
      const fromXI = playingXI[source.index];
      if (!fromXI) return;
      if (impactPlayer) returnToSquad(impactPlayer);
      setImpactPlayer(fromXI);
      setPlayingXI((prev) => {
        const next = [...prev];
        next[source.index] = null;
        return next;
      });
    }
  };

  const handleRemoveFromXI = (index: number) => {
    const player = playingXI[index];
    if (!player) return;
    setPlayingXI((prev) => {
      const next = [...prev];
      next[index] = null;
      return next;
    });
    returnToSquad(player);
  };

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <Header onReset={resetAll} />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 pb-8 pt-6 sm:px-6">
        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragStart={handleDragStart}
          onDragEnd={handleDragEnd}
        >
          <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[500px_1fr] lg:gap-8">
            {/* Left: Squad */}
            <DroppableSquad>
              <SquadPanel onAddPlayerClick={() => setIsAddModalOpen(true)}>
                {squadPlayers.map((player) => (
                  <DraggableSquadPlayer
                    key={player.id}
                    player={player}
                    onRemove={removeFromSquad}
                  />
                ))}
              </SquadPanel>
            </DroppableSquad>

            {/* Right: Builder */}
            <div className="flex flex-col gap-6">
              <PlayingXIGrid>
                {playingXI.map((slot, index) => (
                  <XISlot
                    key={`xi-${index}`}
                    index={index}
                    player={slot}
                    onRemove={() => handleRemoveFromXI(index)}
                  />
                ))}
              </PlayingXIGrid>

              <DroppableImpact player={impactPlayer} />
            </div>
          </div>

          <DragOverlay>
            {activePlayer ? (
              <div className="scale-105 shadow-lg">
                <PlayerCard player={activePlayer} isDragging />
              </div>
            ) : null}
          </DragOverlay>
        </DndContext>

        <AddPlayerModal
          isOpen={isAddModalOpen}
          onClose={() => setIsAddModalOpen(false)}
          onAdd={handleAddPlayer}
        />
      </main>
    </div>
  );
}

type DraggableSquadPlayerProps = {
  player: Player;
  onRemove: (playerId: string) => void;
};

function DraggableSquadPlayer({ player, onRemove }: DraggableSquadPlayerProps) {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id: `squad-${player.id}`,
    data: { type: "squad", playerId: player.id } as DragSource,
  });

  return (
    <div
      ref={setNodeRef}
      {...listeners}
      {...attributes}
      className={isDragging ? "opacity-0" : ""}
    >
      <PlayerCard player={player} isDragging={isDragging} onRemove={() => onRemove(player.id)} />
    </div>
  );
}

type XISlotProps = {
  index: number;
  player: Player | null;
  onRemove: () => void;
};

function XISlot({ index, player, onRemove }: XISlotProps) {
  const id = `xi-${index}`;
  const { isOver, setNodeRef: setDropRef } = useDroppable({
    id,
  });

  return (
    <div ref={setDropRef}>
      {player ? (
        <DraggableXIPlayerCard
          player={player}
          index={index}
          isOver={isOver}
          onRemove={onRemove}
        />
      ) : (
        <PlayerSlot isOver={isOver} />
      )}
    </div>
  );
}

type DroppableImpactProps = {
  player: Player | null;
};

function DroppableImpact({ player }: DroppableImpactProps) {
  const { isOver, setNodeRef } = useDroppable({
    id: "impact",
  });

  const {
    attributes,
    listeners,
    setNodeRef: setDragRef,
    isDragging,
  } = useDraggable({
    id: "impact-draggable",
    data: { type: "impact" } as DragSource,
    disabled: !player,
  });

  return (
    <div ref={setNodeRef}>
      <ImpactSlot>
        <div
          ref={setDragRef}
          {...listeners}
          {...attributes}
          className={isDragging ? "opacity-0" : ""}
        >
          <PlayerSlot isOver={isOver} label="Drop Impact Player">
            {player && (
              <div className="flex flex-col items-center justify-center gap-2">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <div className="relative h-12 w-12 overflow-hidden rounded-full border border-border bg-[#0F1628]">
                  {player.image ? (
                    <img
                      src={player.image}
                      alt={player.name}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-sm text-text/60">
                      {player.name.charAt(0).toUpperCase()}
                    </div>
                  )}
                </div>
                <div className="line-clamp-2 text-[11px] font-medium leading-tight text-text/90">
                  {player.name}
                </div>
              </div>
            )}
          </PlayerSlot>
        </div>
      </ImpactSlot>
    </div>
  );
}

type DraggableXIPlayerCardProps = {
  player: Player;
  index: number;
  isOver?: boolean;
  onRemove: () => void;
};

function DraggableXIPlayerCard({
  player,
  index,
  isOver,
  onRemove,
}: DraggableXIPlayerCardProps) {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id: `xi-${player.id}-${index}`,
    data: { type: "xi", index } as DragSource,
  });

  return (
    <div
      ref={setNodeRef}
      {...listeners}
      {...attributes}
      className={isDragging ? "opacity-0" : ""}
    >
      <PlayerSlot isOver={isOver}>
        <div className="relative flex flex-col items-center justify-center gap-2">
          <button
            type="button"
            className="absolute right-1 top-1 flex h-5 w-5 cursor-pointer items-center justify-center rounded-full bg-red-500 text-xs font-semibold text-white"
            onClick={(e) => {
              e.stopPropagation();
              e.preventDefault();
              onRemove();
            }}
            onMouseDown={(e) => {
              e.stopPropagation();
              e.preventDefault();
            }}
            onTouchStart={(e) => {
              e.stopPropagation();
              e.preventDefault();
            }}
          >
            ×
          </button>
          <div className="relative h-12 w-12 overflow-hidden rounded-full border border-border bg-[#0F1628]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {player.image ? (
              <img
                src={player.image}
                alt={player.name}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center text-sm text-text/60">
                {player.name.charAt(0).toUpperCase()}
              </div>
            )}
          </div>
          <div className="line-clamp-2 text-[11px] font-medium leading-tight text-text/90">
            {player.name}
          </div>
        </div>
      </PlayerSlot>
    </div>
  );
}

function DroppableSquad({ children }: { children: React.ReactNode }) {
  const { setNodeRef } = useDroppable({
    id: "squad-pool",
  });

  return <div ref={setNodeRef}>{children}</div>;
}
