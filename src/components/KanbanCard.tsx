"use client";

import type { HTMLAttributes } from "react";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripVertical, Trash2 } from "lucide-react";
import type { Card } from "@/lib/kanban";

interface CardSurfaceProps {
  card: Card;
  onDelete?: (cardId: string) => void;
  isDragging?: boolean;
  isOverlay?: boolean;
  dragProps?: HTMLAttributes<HTMLDivElement>;
}

export function CardSurface({
  card,
  onDelete,
  isDragging = false,
  isOverlay = false,
  dragProps,
}: CardSurfaceProps) {
  return (
    <article
      data-testid={isOverlay ? "drag-overlay-card" : `card-${card.id}`}
      {...dragProps}
      className={[
        "group relative rounded-xl border bg-white p-3.5 transition-all duration-150",
        "select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/70",
        isOverlay
          ? "rotate-[1.5deg] scale-[1.02] border-indigo-300 shadow-[0_18px_36px_-10px_rgba(15,23,42,0.18)] cursor-grabbing"
          : isDragging
            ? "border-dashed border-slate-300 bg-slate-50/80 opacity-35 shadow-none"
            : "border-slate-200/90 shadow-[0_1px_2px_rgba(15,23,42,0.04)] hover:border-slate-300 hover:shadow-[0_6px_16px_-6px_rgba(15,23,42,0.1)] cursor-grab active:cursor-grabbing",
      ].join(" ")}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-start gap-2 min-w-0">
          <span
            aria-hidden="true"
            className="mt-0.5 shrink-0 text-slate-300 transition-colors group-hover:text-slate-400"
          >
            <GripVertical className="h-4 w-4" />
          </span>
          <h3 className="text-[14px] font-semibold leading-snug text-slate-900 break-words">
            {card.title}
          </h3>
        </div>

        {onDelete && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onDelete(card.id);
            }}
            onPointerDown={(e) => e.stopPropagation()}
            aria-label={`Delete ${card.title}`}
            data-testid={`delete-card-${card.id}`}
            className="shrink-0 rounded-md p-1 text-slate-400 opacity-50 transition-all hover:bg-rose-50 hover:text-rose-600 hover:opacity-100 group-hover:opacity-100 focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500/60"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      {card.details && (
        <p className="mt-1.5 pl-6 text-[13px] leading-relaxed text-slate-600 break-words">
          {card.details}
        </p>
      )}
    </article>
  );
}

interface KanbanCardProps {
  card: Card;
  onDelete: (cardId: string) => void;
}

export function KanbanCard({ card, onDelete }: KanbanCardProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: card.id,
    data: {
      type: "card",
      card,
    },
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <div ref={setNodeRef} style={style}>
      <CardSurface
        card={card}
        onDelete={onDelete}
        isDragging={isDragging}
        dragProps={{ ...attributes, ...listeners }}
      />
    </div>
  );
}
