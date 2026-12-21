import { expect, test, type Locator, type Page } from "@playwright/test";

async function dragCardTo(page: Page, source: Locator, target: Locator) {
  const sourceBox = await source.boundingBox();
  const targetBox = await target.boundingBox();
  if (!sourceBox || !targetBox) {
    throw new Error("Missing bounding box for drag operation");
  }

  const startX = sourceBox.x + sourceBox.width / 2;
  const startY = sourceBox.y + sourceBox.height / 2;
  const endX = targetBox.x + targetBox.width / 2;
  const endY = targetBox.y + targetBox.height / 2;

  await page.mouse.move(startX, startY);
  await page.mouse.down();
  // Move past dnd-kit PointerSensor distance threshold (6px)
  await page.mouse.move(startX + 10, startY + 10, { steps: 4 });
  await page.mouse.move(endX, endY, { steps: 16 });
  await page.mouse.up();
}

test.describe("Meridian Kanban Board", () => {
  const consoleErrors: string[] = [];
  const pageErrors: string[] = [];

  test.beforeEach(async ({ page }) => {
    consoleErrors.length = 0;
    pageErrors.length = 0;
    page.on("console", (msg) => {
      if (msg.type() === "error") {
        consoleErrors.push(msg.text());
      }
    });
    page.on("pageerror", (err) => {
      pageErrors.push(err.message);
    });

    await page.goto("/");
    await expect(page.getByTestId("kanban-board")).toBeVisible();
  });

  test.afterEach(() => {
    expect(consoleErrors).toEqual([]);
    expect(pageErrors).toEqual([]);
  });

  test("renders one board with five fixed renameable columns and dummy data", async ({
    page,
  }) => {
    const columnIds = [
      "col-backlog",
      "col-ready",
      "col-in-progress",
      "col-in-review",
      "col-complete",
    ];

    for (const id of columnIds) {
      await expect(page.getByTestId(`column-${id}`)).toBeVisible();
    }

    await expect(page.getByTestId("total-card-count")).toHaveText("12 cards");
    await expect(page.getByText("Audit onboarding copy")).toBeVisible();
    await expect(page.getByText("Initial board seed")).toBeVisible();

    // Ensure no forbidden features or login controls exist
    await expect(page.getByRole("searchbox")).toHaveCount(0);
    await expect(page.getByText(/archive/i)).toHaveCount(0);
    await expect(page.getByText(/sign in|log in|login/i)).toHaveCount(0);
  });

  test("renames columns inline and handles Escape and blank values", async ({
    page,
  }) => {
    await page.getByTestId("column-title-button-col-backlog").click();
    const input = page.getByTestId("column-title-input-col-backlog");
    await input.fill("Triage");
    await input.press("Enter");

    await expect(
      page.getByTestId("column-title-button-col-backlog")
    ).toHaveText("Triage");

    await page.getByTestId("column-title-button-col-ready").click();
    const readyInput = page.getByTestId("column-title-input-col-ready");
    await readyInput.fill("Abandoned Edit");
    await readyInput.press("Escape");

    await expect(page.getByTestId("column-title-button-col-ready")).toHaveText(
      "Ready"
    );

    await page.getByTestId("column-title-button-col-in-review").click();
    const reviewInput = page.getByTestId("column-title-input-col-in-review");
    await reviewInput.fill("   ");
    await reviewInput.press("Enter");

    await expect(
      page.getByTestId("column-title-button-col-in-review")
    ).toHaveText("In Review");
  });

  test("adds and deletes cards within columns", async ({ page }) => {
    await page.getByTestId("add-card-trigger-col-backlog").click();
    await page
      .getByTestId("new-card-title-col-backlog")
      .fill("Verify release build");
    await page
      .getByTestId("new-card-details-col-backlog")
      .fill("Confirm clean production bundle with zero warnings.");
    await page.getByTestId("submit-card-col-backlog").click();

    const backlogCol = page.getByTestId("column-col-backlog");
    await expect(backlogCol.getByText("Verify release build")).toBeVisible();
    await expect(
      backlogCol.getByText("Confirm clean production bundle with zero warnings.")
    ).toBeVisible();
    await expect(page.getByTestId("column-count-col-backlog")).toHaveText("4");
    await expect(page.getByTestId("total-card-count")).toHaveText("13 cards");

    await page.getByTestId("delete-card-card-1").click();
    await expect(page.getByText("Audit onboarding copy")).toHaveCount(0);
    await expect(page.getByTestId("column-count-col-backlog")).toHaveText("3");
    await expect(page.getByTestId("total-card-count")).toHaveText("12 cards");
  });

  test("drags and drops a card across columns and into an emptied column", async ({
    page,
  }) => {
    const card1 = page.getByTestId("card-card-1");
    const readyDropzone = page.getByTestId("column-dropzone-col-ready");

    await dragCardTo(page, card1, readyDropzone);

    await expect(
      page.getByTestId("column-col-backlog").getByTestId("card-card-1")
    ).toHaveCount(0);
    await expect(
      page.getByTestId("column-col-ready").getByTestId("card-card-1")
    ).toBeVisible();
    await expect(page.getByTestId("column-count-col-backlog")).toHaveText("2");
    await expect(page.getByTestId("column-count-col-ready")).toHaveText("3");

    // Empty the Complete column, then drag card-1 into the empty column
    await page.getByTestId("delete-card-card-11").click();
    await page.getByTestId("delete-card-card-12").click();
    await expect(page.getByTestId("column-count-col-complete")).toHaveText("0");
    await expect(
      page.getByTestId("column-col-complete").getByText("Drop a card here")
    ).toBeVisible();

    const completeDropzone = page.getByTestId("column-dropzone-col-complete");
    await dragCardTo(page, page.getByTestId("card-card-1"), completeDropzone);

    await expect(
      page.getByTestId("column-col-complete").getByTestId("card-card-1")
    ).toBeVisible();
    await expect(page.getByTestId("column-count-col-complete")).toHaveText("1");
  });

  test("reorders cards within the same column via drag and drop", async ({
    page,
  }) => {
    const backlogCards = page
      .getByTestId("column-col-backlog")
      .locator("article");
    await expect(backlogCards.nth(0)).toHaveAttribute(
      "data-testid",
      "card-card-1"
    );

    await dragCardTo(
      page,
      page.getByTestId("card-card-1"),
      page.getByTestId("card-card-3")
    );

    const reorderedIds = await backlogCards.evaluateAll((nodes) =>
      nodes.map((node) => node.getAttribute("data-testid"))
    );
    expect(reorderedIds).toEqual(["card-card-2", "card-card-3", "card-card-1"]);
  });

  test("does not persist edits across a full page reload", async ({ page }) => {
    await page.getByTestId("column-title-button-col-backlog").click();
    const input = page.getByTestId("column-title-input-col-backlog");
    await input.fill("Temporary Name");
    await input.press("Enter");

    await page.getByTestId("delete-card-card-1").click();
    await expect(page.getByTestId("total-card-count")).toHaveText("11 cards");

    await page.reload();

    await expect(
      page.getByTestId("column-title-button-col-backlog")
    ).toHaveText("Backlog");
    await expect(page.getByTestId("total-card-count")).toHaveText("12 cards");
    await expect(page.getByText("Audit onboarding copy")).toBeVisible();
  });
});
