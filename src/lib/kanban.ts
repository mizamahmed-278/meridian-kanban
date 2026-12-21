export interface Card {
  id: string;
  title: string;
  details: string;
}

export interface Column {
  id: string;
  title: string;
  cards: Card[];
}

export function createInitialColumns(): Column[] {
  return [
    {
      id: "col-backlog",
      title: "Backlog",
      cards: [
        {
          id: "card-1",
          title: "Audit onboarding copy",
          details: "Review welcome steps and shorten initial setup tooltips.",
        },
        {
          id: "card-2",
          title: "Design empty column state",
          details: "Add subtle dashed dropzone styling when a column has zero cards.",
        },
        {
          id: "card-3",
          title: "Evaluate font scale",
          details: "Compare 13px and 14px card body sizing on high-DPI displays.",
        },
      ],
    },
    {
      id: "col-ready",
      title: "Ready",
      cards: [
        {
          id: "card-4",
          title: "Finalize header typography",
          details: "Lock letter-spacing and muted slate contrast for the top bar.",
        },
        {
          id: "card-5",
          title: "Keyboard focus outlines",
          details: "Ensure tab navigation highlights card actions and column inputs.",
        },
      ],
    },
    {
      id: "col-in-progress",
      title: "In Progress",
      cards: [
        {
          id: "card-6",
          title: "Smooth drag overlay",
          details: "Match card elevation and subtle tilt while dragging between columns.",
        },
        {
          id: "card-7",
          title: "Inline column renaming",
          details: "Support click-to-edit on column headers with Enter and Escape shortcuts.",
        },
        {
          id: "card-8",
          title: "Card creation form",
          details: "Keep title and details fields compact inside the active column.",
        },
      ],
    },
    {
      id: "col-in-review",
      title: "In Review",
      cards: [
        {
          id: "card-9",
          title: "Responsive column grid",
          details: "Verify five-column horizontal scroll on narrow viewports.",
        },
        {
          id: "card-10",
          title: "Delete action affordance",
          details: "Reveal card removal trigger cleanly on hover and keyboard focus.",
        },
      ],
    },
    {
      id: "col-complete",
      title: "Complete",
      cards: [
        {
          id: "card-11",
          title: "Color palette tokens",
          details: "Define alabaster canvas, hairline borders, and slate ink surfaces.",
        },
        {
          id: "card-12",
          title: "Initial board seed",
          details: "Populate all five workflow stages with representative sample cards.",
        },
      ],
    },
  ];
}

export function renameColumn(
  columns: Column[],
  columnId: string,
  newTitle: string
): Column[] {
  const trimmed = newTitle.trim();
  if (!trimmed) {
    return columns;
  }

  return columns.map((column) =>
    column.id === columnId ? { ...column, title: trimmed } : column
  );
}

export function addCard(
  columns: Column[],
  columnId: string,
  title: string,
  details: string,
  id?: string
): Column[] {
  const trimmedTitle = title.trim();
  if (!trimmedTitle) {
    return columns;
  }

  const newCard: Card = {
    id: id ?? crypto.randomUUID(),
    title: trimmedTitle,
    details: details.trim(),
  };

  return columns.map((column) =>
    column.id === columnId
      ? { ...column, cards: [...column.cards, newCard] }
      : column
  );
}

export function deleteCard(columns: Column[], cardId: string): Column[] {
  return columns.map((column) => ({
    ...column,
    cards: column.cards.filter((card) => card.id !== cardId),
  }));
}

export function findCardColumn(
  columns: Column[],
  id: string
): Column | undefined {
  const directColumn = columns.find((column) => column.id === id);
  if (directColumn) {
    return directColumn;
  }

  return columns.find((column) =>
    column.cards.some((card) => card.id === id)
  );
}

export function moveCard(
  columns: Column[],
  activeCardId: string,
  overId: string
): Column[] {
  if (activeCardId === overId) {
    return columns;
  }

  const sourceColumn = findCardColumn(columns, activeCardId);
  const targetColumn = findCardColumn(columns, overId);

  if (!sourceColumn || !targetColumn) {
    return columns;
  }

  const activeIndex = sourceColumn.cards.findIndex(
    (card) => card.id === activeCardId
  );
  const movingCard = sourceColumn.cards[activeIndex];
  if (!movingCard) {
    return columns;
  }

  const isOverColumnContainer = targetColumn.id === overId;

  if (sourceColumn.id === targetColumn.id) {
    const targetIndex = isOverColumnContainer
      ? targetColumn.cards.length - 1
      : targetColumn.cards.findIndex((card) => card.id === overId);

    if (targetIndex < 0 || activeIndex === targetIndex) {
      return columns;
    }

    const reordered = [...sourceColumn.cards];
    reordered.splice(activeIndex, 1);
    reordered.splice(targetIndex, 0, movingCard);

    return columns.map((column) =>
      column.id === sourceColumn.id ? { ...column, cards: reordered } : column
    );
  }

  const overIndex = isOverColumnContainer
    ? targetColumn.cards.length
    : targetColumn.cards.findIndex((card) => card.id === overId);

  const insertIndex = overIndex < 0 ? targetColumn.cards.length : overIndex;

  return columns.map((column) => {
    if (column.id === sourceColumn.id) {
      return {
        ...column,
        cards: column.cards.filter((card) => card.id !== activeCardId),
      };
    }

    if (column.id === targetColumn.id) {
      const nextCards = [...column.cards];
      nextCards.splice(insertIndex, 0, movingCard);
      return { ...column, cards: nextCards };
    }

    return column;
  });
}
