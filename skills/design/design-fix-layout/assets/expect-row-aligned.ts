import { expect, type Locator, type Page } from "@playwright/test";

/**
 * design-fix-layout rule 1 and 9 as a Playwright check. Copy into a project's e2e helpers.
 *
 *   await expectRowAligned(page, page.getByRole("banner"), { height: 32 });
 *
 * Every visible control in `row` (buttons, links, segmented groups, inputs) must
 * share one height and one top; composite controls count through their container.
 * Also fails when the page scrolls horizontally.
 */
export async function expectRowAligned(
  page: Page,
  row: Locator,
  options: { height?: number; composite?: string } = {},
) {
  const composite =
    options.composite ?? "[role=radiogroup],[role=tablist],[data-composite]";
  const boxes = await row.evaluate((root, compositeSelector) => {
    const selector =
      "button, a[href], input:not([type=hidden]), select, [role=radiogroup], [role=tablist], [data-composite]";
    return [...root.querySelectorAll<HTMLElement>(selector)]
      .filter((el) => !el.parentElement?.closest(compositeSelector))
      .map((el) => el.getBoundingClientRect())
      .filter((b) => b.width > 0 && b.height > 0)
      .map((b) => ({ top: Math.round(b.top), height: Math.round(b.height) }));
  }, composite);

  expect(boxes.length, "controls in the row").toBeGreaterThan(1);
  const height = options.height ?? boxes[0]!.height;
  for (const box of boxes) {
    expect(box.height, "row height").toBe(height);
    expect(box.top, "row top").toBe(boxes[0]!.top);
  }
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
  );
  expect(overflow, "horizontal scroll").toBe(false);
}
