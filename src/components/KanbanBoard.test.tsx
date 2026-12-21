import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { KanbanBoard } from "./KanbanBoard";

describe("KanbanBoard UI", () => {
  it("renders one board with five fixed columns and seeded dummy cards", () => {
    render(<KanbanBoard />);

    const board = screen.getByTestId("kanban-board");
    expect(board).toBeInTheDocument();

    const columns = [
      "col-backlog",
      "col-ready",
      "col-in-progress",
      "col-in-review",
      "col-complete",
    ];
    for (const id of columns) {
      expect(screen.getByTestId(`column-${id}`)).toBeInTheDocument();
    }

    expect(screen.getByText("Audit onboarding copy")).toBeInTheDocument();
    expect(screen.getByTestId("total-card-count")).toHaveTextContent("12 cards");
  });

  it("renames a column inline and supports Escape cancellation", async () => {
    const user = userEvent.setup();
    render(<KanbanBoard />);

    await user.click(screen.getByTestId("column-title-button-col-backlog"));
    const input = screen.getByTestId("column-title-input-col-backlog");
    await user.clear(input);
    await user.type(input, "Discovery{Enter}");

    expect(screen.getByTestId("column-title-button-col-backlog")).toHaveTextContent(
      "Discovery"
    );

    await user.click(screen.getByTestId("column-title-button-col-ready"));
    const readyInput = screen.getByTestId("column-title-input-col-ready");
    await user.clear(readyInput);
    await user.type(readyInput, "Temporary{Escape}");

    expect(screen.getByTestId("column-title-button-col-ready")).toHaveTextContent(
      "Ready"
    );
  });

  it("keeps existing column title if renamed to whitespace", async () => {
    const user = userEvent.setup();
    render(<KanbanBoard />);

    await user.click(screen.getByTestId("column-title-button-col-ready"));
    const input = screen.getByTestId("column-title-input-col-ready");
    await user.clear(input);
    await user.type(input, "   {Enter}");

    expect(screen.getByTestId("column-title-button-col-ready")).toHaveTextContent(
      "Ready"
    );
  });

  it("adds a new card with title and details to the chosen column", async () => {
    const user = userEvent.setup();
    render(<KanbanBoard />);

    await user.click(screen.getByTestId("add-card-trigger-col-ready"));
    await user.type(screen.getByTestId("new-card-title-col-ready"), "New milestone");
    await user.type(
      screen.getByTestId("new-card-details-col-ready"),
      "Coordinate release notes and QA checklist."
    );
    await user.click(screen.getByTestId("submit-card-col-ready"));

    const readyCol = screen.getByTestId("column-col-ready");
    expect(within(readyCol).getByText("New milestone")).toBeInTheDocument();
    expect(
      within(readyCol).getByText("Coordinate release notes and QA checklist.")
    ).toBeInTheDocument();
    expect(screen.getByTestId("column-count-col-ready")).toHaveTextContent("3");
    expect(screen.getByTestId("total-card-count")).toHaveTextContent("13 cards");
  });

  it("deletes a card from its column", async () => {
    const user = userEvent.setup();
    render(<KanbanBoard />);

    expect(screen.getByText("Finalize header typography")).toBeInTheDocument();
    await user.click(screen.getByTestId("delete-card-card-4"));

    expect(screen.queryByText("Finalize header typography")).not.toBeInTheDocument();
    expect(screen.getByTestId("column-count-col-ready")).toHaveTextContent("1");
    expect(screen.getByTestId("total-card-count")).toHaveTextContent("11 cards");
  });

  it("omits search, archive, and login UI", () => {
    render(<KanbanBoard />);

    expect(screen.queryByRole("searchbox")).not.toBeInTheDocument();
    expect(screen.queryByText(/archive/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/sign in|log in|login/i)).not.toBeInTheDocument();
  });
});
