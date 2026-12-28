import type { Locator } from "@playwright/test";

/** The element's box; fails the test when the element is not rendered. */
export async function boundingBoxOf(locator: Locator): Promise<{ x: number; y: number; width: number; height: number }> {
  const box = await locator.boundingBox();
  if (box === null) throw new Error(`no bounding box for ${locator}`);
  return box;
}
