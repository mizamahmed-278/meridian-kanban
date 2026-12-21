"use client";

import { useEffect, useRef, useState } from "react";
import { useDroppable } from "@dnd-kit/core";
import {
  SortableContext,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { Pencil, Plus, X } from "lucide-react";
import type { Column } from "@/lib/kanban";
import { KanbanCard } from "./KanbanCard";

interface AccentStyle {
  bar: string;
  badge: string;
  dropRing: string;
}

const COLUMN_ACCENTS: AccentStyle[] = [
  {
    bar: "bg-slate-500",
    badge: "bg-slate-200/80 text-slate-700",
    dropRing: "ring-slate-300 bg-slate-100/80",
  },
  {
    bar: "bg-indigo-600",
    badge: "bg-indigo-50 text-indigo-700 ring-1 ring-inset ring-indigo-200/80",
    dropRing: "ring-indigo-300 bg-indigo-50/50",
  },
  {
    bar: "bg-amber-500",
    badge: "bg-amber-50 text-amber-800 ring-1 ring-inset ring-amber-200/80",
    dropRing: "ring-amber-300 bg-amber-50/40",
  },
  {
    bar: "bg-sky-600",
    badge: "bg-sky-50 text-sky-700 ring-1 ring-inset ring-sky-200/80",
    dropRing: "ring-sky-300 bg-sky-50/40",
  },
  {
    bar: "bg-emerald-600",
    badge: "bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-200/80",
    dropRing: "ring-emerald-300 bg-emerald-50/40",
  },
];

interface KanbanColumnProps {
  column: Column;
  index: number;
  onRename: (columnId: string, newTitle: string) => void;
  onAddCard: (columnId: string, title: string, details: string) => void;
  onDeleteCard: (cardId: string) => void;
}

export function KanbanColumn({
  column,
  index,
  onRename,
  onAddCard,
  onDeleteCard,
}: KanbanColumnProps) {
  const accent = COLUMN_ACCENTS[index % COLUMN_ACCENTS.length];
  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [titleDraft, setTitleDraft] = useState(column.title);
  const titleInputRef = useRef<HTMLInputElement>(null);

  const [isAddingCard, setIsAddingCard] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newDetails, setNewDetails] = useState("");

  const { setNodeRef, isOver } = useDroppable({
    id: column.id,
    data: {
      type: "column",
      column,
    },
  });

  useEffect(() => {
    if (isEditingTitle) {
      titleInputRef.current?.focus();
      titleInputRef.current?.select();
    }
  }, [isEditingTitle]);

  function startEditingTitle() {
    setTitleDraft(column.title);
    setIsEditingTitle(true);
  }

  function commitTitle() {
    const trimmed = titleDraft.trim();
    if (trimmed && trimmed !== column.title) {
      onRename(column.id, trimmed);
    } else {
      setTitleDraft(column.title);
    }
    setIsEditingTitle(false);
  }

  function cancelTitleEdit() {
    setTitleDraft(column.title);
    setIsEditingTitle(false);
  }

  function handleAddSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!newTitle.trim()) {
      return;
    }
    onAddCard(column.id, newTitle, newDetails);
    setNewTitle("");
    setNewDetails("");
    setIsAddingCard(false);
  }

  function cancelAddCard() {
    setNewTitle("");
    setNewDetails("");
    setIsAddingCard(false);
  }

  return (
    <section
      data-testid={`column-${column.id}`}
      aria-label={column.title}
      className="flex flex-col rounded-2xl border border-slate-200/80 bg-[#EFF1F5]/85 shadow-[0_1px_3px_rgba(15,23,42,0.03)] overflow-hidden"
    >
      <div className={`h-1 w-full ${accent.bar}`} />

      <header className="flex items-center justify-between gap-2 px-3.5 pt-3.5 pb-2.5">
        {isEditingTitle ? (
          <input
            ref={titleInputRef}
            type="text"
            value={titleDraft}
            onChange={(e) => setTitleDraft(e.target.value)}
            onBlur={commitTitle}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                commitTitle();
              } else if (e.key === "Escape") {
                e.preventDefault();
                cancelTitleEdit();
              }
            }}
            aria-label={`Rename ${column.title} column`}
            data-testid={`column-title-input-${column.id}`}
            maxLength={40}
            className="w-full rounded-lg border border-indigo-400 bg-white px-2.5 py-1 text-[13px] font-semibold tracking-tight text-slate-900 shadow-xs focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
          />
        ) : (
          <button
            type="button"
            onClick={startEditingTitle}
            data-testid={`column-title-button-${column.id}`}
            title="Click to rename column"
            className="group/title flex min-w-0 items-center gap-1.5 rounded-md px-1 py-0.5 text-left transition-colors hover:bg-slate-200/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/60"
          >
            <h2 className="truncate text-[13px] font-semibold tracking-tight text-slate-800">
              {column.title}
            </h2>
            <Pencil
              aria-hidden="true"
              className="h-3 w-3 shrink-0 text-slate-400 opacity-0 transition-opacity group-hover/title:opacity-100"
            />
          </button>
        )}

        <span
          data-testid={`column-count-${column.id}`}
          className={`shrink-0 rounded-full px-2 py-0.5 font-mono text-[11px] font-medium tabular-nums ${accent.badge}`}
        >
          {column.cards.length}
        </span>
      </header>

      <div
        ref={setNodeRef}
        data-testid={`column-dropzone-${column.id}`}
        className={[
          "flex flex-1 flex-col gap-2.5 px-3 pb-3 min-h-[180px] rounded-b-xl transition-colors duration-150",
          isOver ? `ring-2 ring-inset ${accent.dropRing}` : "",
        ].join(" ")}
      >
        <SortableContext
          items={column.cards.map((card) => card.id)}
          strategy={verticalListSortingStrategy}
        >
          {column.cards.length === 0 ? (
            <div className="flex flex-1 items-center justify-center rounded-xl border border-dashed border-slate-300/80 bg-white/40 px-3 py-8 text-center">
              <p className="text-xs font-medium text-slate-400">
                Drop a card here
              </p>
            </div>
          ) : (
            column.cards.map((card) => (
              <KanbanCard
                key={card.id}
                card={card}
                onDelete={onDeleteCard}
              />
            ))
          )}
        </SortableContext>
      </div>

      <div className="px-3 pb-3 pt-1">
        {isAddingCard ? (
          <form
            onSubmit={handleAddSubmit}
            data-testid={`add-card-form-${column.id}`}
            onKeyDown={(e) => {
              if (e.key === "Escape") {
                e.preventDefault();
                cancelAddCard();
              }
            }}
            className="rounded-xl border border-slate-200 bg-white p-3 shadow-sm"
          >
            <input
              type="text"
              autoFocus
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="Card title"
              aria-label="Card title"
              data-testid={`new-card-title-${column.id}`}
              maxLength={80}
              className="w-full rounded-lg border border-slate-200 bg-slate-50/70 px-2.5 py-1.5 text-[13px] font-medium text-slate-900 placeholder:text-slate-400 focus:border-indigo-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
            <textarea
              value={newDetails}
              onChange={(e) => setNewDetails(e.target.value)}
              placeholder="Details (optional)"
              aria-label="Card details"
              data-testid={`new-card-details-${column.id}`}
              rows={2}
              maxLength={240}
              className="mt-2 w-full resize-none rounded-lg border border-slate-200 bg-slate-50/70 px-2.5 py-1.5 text-[12.5px] leading-relaxed text-slate-700 placeholder:text-slate-400 focus:border-indigo-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
            <div className="mt-2.5 flex items-center justify-end gap-1.5">
              <button
                type="button"
                onClick={cancelAddCard}
                aria-label="Cancel adding card"
                className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-100"
              >
                <X className="h-3.5 w-3.5" />
                Cancel
              </button>
              <button
                type="submit"
                disabled={!newTitle.trim()}
                data-testid={`submit-card-${column.id}`}
                className="rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-indigo-600 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Add card
              </button>
            </div>
          </form>
        ) : (
          <button
            type="button"
            onClick={() => setIsAddingCard(true)}
            data-testid={`add-card-trigger-${column.id}`}
            className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-transparent py-2 text-xs font-medium text-slate-600 transition-colors hover:border-slate-200/90 hover:bg-white/80 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/60"
          >
            <Plus className="h-3.5 w-3.5" />
            Add card
          </button>
        )}
      </div>
    </section>
  );
}
