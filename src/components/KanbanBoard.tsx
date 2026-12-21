"use client";

import { useState } from "react";
import {
  DndContext,
  DragOverlay,
  KeyboardSensor,
  PointerSensor,
  closestCorners,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragOverEvent,
  type DragStartEvent,
} from "@dnd-kit/core";
import { sortableKeyboardCoordinates } from "@dnd-kit/sortable";
import {
  addCard,
  createInitialColumns,
  deleteCard,
  findCardColumn,
  moveCard,
  renameColumn,
  type Card,
  type Column,
} from "@/lib/kanban";
import { CardSurface } from "./KanbanCard";
import { KanbanColumn } from "./KanbanColumn";

export function KanbanBoard() {
  const [columns, setColumns] = useState<Column[]>(() => createInitialColumns());
  const [activeCard, setActiveCard] = useState<Card | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 6,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const totalCards = columns.reduce((sum, col) => sum + col.cards.length, 0);

  function handleRenameColumn(columnId: string, newTitle: string) {
    setColumns((prev) => renameColumn(prev, columnId, newTitle));
  }

  function handleAddCard(columnId: string, title: string, details: string) {
    setColumns((prev) => addCard(prev, columnId, title, details));
  }

  function handleDeleteCard(cardId: string) {
    setColumns((prev) => deleteCard(prev, cardId));
  }

  function handleDragStart(event: DragStartEvent) {
    const activeId = String(event.active.id);
    const card = columns
      .flatMap((col) => col.cards)
      .find((item) => item.id === activeId);
    setActiveCard(card ?? null);
  }

  function handleDragOver(event: DragOverEvent) {
    const { active, over } = event;
    if (!over) {
      return;
    }

    const activeId = String(active.id);
    const overId = String(over.id);

    setColumns((prev) => {
      const sourceColumn = findCardColumn(prev, activeId);
      const targetColumn = findCardColumn(prev, overId);
      if (!sourceColumn || !targetColumn || sourceColumn.id === targetColumn.id) {
        return prev;
      }
      return moveCard(prev, activeId, overId);
    });
  }

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    setActiveCard(null);

    if (!over) {
      return;
    }

    const activeId = String(active.id);
    const overId = String(over.id);
    if (activeId !== overId) {
      setColumns((prev) => moveCard(prev, activeId, overId));
    }
  }

  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-20 border-b border-slate-200/80 bg-white/85 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-[1600px] items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-900 text-white shadow-xs">
              <svg
                viewBox="0 0 20 20"
                fill="none"
                aria-hidden="true"
                className="h-4 w-4"
              >
                <rect x="2.5" y="3.5" width="3.5" height="13" rx="1" fill="currentColor" />
                <rect x="8.25" y="3.5" width="3.5" height="9" rx="1" fill="#818CF8" />
                <rect x="14" y="3.5" width="3.5" height="11" rx="1" fill="currentColor" />
              </svg>
            </div>
            <div className="flex items-baseline gap-2.5">
              <h1 className="text-[15px] font-bold tracking-tight text-slate-900">
                Meridian
              </h1>
              <span className="hidden text-xs font-medium text-slate-400 sm:inline">
                /
              </span>
              <span className="hidden text-xs font-medium text-slate-500 sm:inline">
                Product Workspace
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 font-mono text-xs text-slate-500 tabular-nums">
            <span>{columns.length} columns</span>
            <span aria-hidden="true" className="text-slate-300">
              |
            </span>
            <span data-testid="total-card-count">{totalCards} cards</span>
          </div>
        </div>
      </header>

      <main className="board-scroll flex-1 overflow-x-auto px-4 py-6 sm:px-6">
        <div className="mx-auto max-w-[1600px]">
          <DndContext
            id="meridian-kanban-dnd"
            sensors={sensors}
            collisionDetection={closestCorners}
            onDragStart={handleDragStart}
            onDragOver={handleDragOver}
            onDragEnd={handleDragEnd}
            onDragCancel={() => setActiveCard(null)}
          >
            <div
              data-testid="kanban-board"
              className="grid min-w-[1120px] grid-cols-5 items-start gap-4"
            >
              {columns.map((column, index) => (
                <KanbanColumn
                  key={column.id}
                  column={column}
                  index={index}
                  onRename={handleRenameColumn}
                  onAddCard={handleAddCard}
                  onDeleteCard={handleDeleteCard}
                />
              ))}
            </div>

            <DragOverlay dropAnimation={{ duration: 160, easing: "ease-out" }}>
              {activeCard ? <CardSurface card={activeCard} isOverlay /> : null}
            </DragOverlay>
          </DndContext>
        </div>
      </main>
    </div>
  );
}
