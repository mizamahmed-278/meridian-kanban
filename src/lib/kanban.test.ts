import { describe, expect, it } from "vitest";
import {
  addCard,
  createInitialColumns,
  deleteCard,
  findCardColumn,
  moveCard,
  renameColumn,
} from "./kanban";

describe("kanban domain logic", () => {
  it("creates five fixed columns seeded with dummy cards containing only title and details", () => {
    const columns = createInitialColumns();

    expect(columns).toHaveLength(5);
    expect(columns.map((c) => c.title)).toEqual([
      "Backlog",
      "Ready",
      "In Progress",
      "In Review",
      "Complete",
    ]);

    const allCards = columns.flatMap((c) => c.cards);
    expect(allCards.length).toBeGreaterThanOrEqual(10);

    for (const card of allCards) {
      expect(Object.keys(card).sort()).toEqual(["details", "id", "title"]);
      expect(card.title.trim().length).toBeGreaterThan(0);
      expect(card.details.trim().length).toBeGreaterThan(0);
    }
  });

  it("renames a column and trims whitespace", () => {
    const columns = createInitialColumns();
    const updated = renameColumn(columns, "col-backlog", "  Ideas  ");

    expect(updated[0].title).toBe("Ideas");
    expect(updated.slice(1).map((c) => c.title)).toEqual(
      columns.slice(1).map((c) => c.title)
    );
    expect(columns[0].title).toBe("Backlog");
  });

  it("ignores blank or whitespace-only column renames", () => {
    const columns = createInitialColumns();
    const updated = renameColumn(columns, "col-ready", "   ");

    expect(updated).toBe(columns);
    expect(updated[1].title).toBe("Ready");
  });

  it("adds a card with trimmed title and details to the target column", () => {
    const columns = createInitialColumns();
    const initialCount = columns[1].cards.length;
    const updated = addCard(
      columns,
      "col-ready",
      "  Ship MVP  ",
      "  Verify drag and drop across columns.  ",
      "card-custom-1"
    );

    expect(updated[1].cards).toHaveLength(initialCount + 1);
    expect(updated[1].cards.at(-1)).toEqual({
      id: "card-custom-1",
      title: "Ship MVP",
      details: "Verify drag and drop across columns.",
    });
  });

  it("does not add a card when the title is blank", () => {
    const columns = createInitialColumns();
    const updated = addCard(columns, "col-ready", "   ", "Some details");

    expect(updated).toBe(columns);
  });

  it("allows adding a card with empty details", () => {
    const columns = createInitialColumns();
    const updated = addCard(columns, "col-ready", "Quick task", "", "card-empty-det");

    expect(updated[1].cards.at(-1)).toEqual({
      id: "card-empty-det",
      title: "Quick task",
      details: "",
    });
  });

  it("deletes a card by id without affecting other cards or columns", () => {
    const columns = createInitialColumns();
    const totalBefore = columns.reduce((sum, c) => sum + c.cards.length, 0);
    const updated = deleteCard(columns, "card-4");
    const totalAfter = updated.reduce((sum, c) => sum + c.cards.length, 0);

    expect(totalAfter).toBe(totalBefore - 1);
    expect(updated[1].cards.some((c) => c.id === "card-4")).toBe(false);
    expect(updated[1].cards.some((c) => c.id === "card-5")).toBe(true);
  });

  it("reorders cards within the same column", () => {
    const columns = createInitialColumns();
    const updated = moveCard(columns, "card-1", "card-3");

    expect(updated[0].cards.map((c) => c.id)).toEqual([
      "card-2",
      "card-3",
      "card-1",
    ]);
  });

  it("moves a card to another column at the target card position", () => {
    const columns = createInitialColumns();
    const updated = moveCard(columns, "card-1", "card-5");

    expect(updated[0].cards.map((c) => c.id)).toEqual(["card-2", "card-3"]);
    expect(updated[1].cards.map((c) => c.id)).toEqual([
      "card-4",
      "card-1",
      "card-5",
    ]);
  });

  it("moves a card into an empty column when dropped onto the column id", () => {
    let columns = createInitialColumns();
    columns = deleteCard(columns, "card-4");
    columns = deleteCard(columns, "card-5");
    expect(columns[1].cards).toHaveLength(0);

    const updated = moveCard(columns, "card-1", "col-ready");

    expect(updated[0].cards.map((c) => c.id)).toEqual(["card-2", "card-3"]);
    expect(updated[1].cards.map((c) => c.id)).toEqual(["card-1"]);
  });

  it("returns unchanged columns when moving to self or unknown ids", () => {
    const columns = createInitialColumns();

    expect(moveCard(columns, "card-1", "card-1")).toBe(columns);
    expect(moveCard(columns, "unknown-card", "col-ready")).toBe(columns);
    expect(moveCard(columns, "card-1", "unknown-target")).toBe(columns);
  });

  it("finds a column either by column id or contained card id", () => {
    const columns = createInitialColumns();

    expect(findCardColumn(columns, "col-in-progress")?.id).toBe("col-in-progress");
    expect(findCardColumn(columns, "card-7")?.id).toBe("col-in-progress");
    expect(findCardColumn(columns, "nonexistent")).toBeUndefined();
  });
});
