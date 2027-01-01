import { test, expect, type Page } from "@playwright/test";
import { readFile } from "node:fs/promises";
function button(page: Page, name: string) {
  return page.getByRole("button", { name, exact: true });
}
test.beforeEach(async ({ page }) => {
  await page.goto("/");
  await expect(button(page, "Open my wallet")).toBeVisible();
  await page.waitForFunction(
    () => navigator.serviceWorker?.controller && crossOriginIsolated,
  );
});
test("offline launch, expense, reload, statistics and CSV download", async ({
  page,
  context,
}) => {
  await context.setOffline(true);
  await page.reload();
  await page.getByLabel("Opening balance · optional").fill("200.01");
  await button(page, "Open my wallet").click();
  await button(page, "Expense").click();
  for (const key of ["1", "2", ".", "3", "Food", "Save expense"])
    await button(page, key).click();
  await expect(page.getByText("$187.71", { exact: true })).toBeVisible();
  await page.reload();
  await expect(page.getByText("$187.71", { exact: true })).toBeVisible();
  await page.getByLabel("Statistics", { exact: true }).click();
  await expect(page.getByText("Highest spend · Food")).toBeVisible();
  await page.getByLabel("Settings", { exact: true }).click();
  await button(page, "Backup, restore & reset").click();
  const waiting = page.waitForEvent("download");
  await button(page, "Export transactions as CSV").click();
  expect(await readFile(await (await waiting).path(), "utf8")).toContain(
    '"Expense","AUD","12.30","Food"',
  );
});
test("narrow screen, interaction, reset cancellation, confirmed reset and restore", async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 790 });
  await page.getByLabel("Cat name").fill("Cleo");
  await button(page, "Open my wallet").click();
  await button(page, "Play with Cleo").click();
  await expect(page.getByText("Ready for a little head scratch?")).toBeHidden();
  const backupScreen = async () => {
    await page.getByLabel("Settings", { exact: true }).click();
    await button(page, "Backup, restore & reset").click();
  };
  await backupScreen();
  const downloading = page.waitForEvent("download");
  await button(page, "Download JSON backup").click();
  const buffer = await readFile(await (await downloading).path());
  expect(JSON.parse(buffer.toString()).wallet.cat_interactions).toContainEqual({
    id: "taps",
    count: 1,
  });
  await page.getByLabel("Type RESET to continue").fill("RESET");
  page.once("dialog", (d) => d.dismiss());
  await button(page, "Reset all data").click();
  await expect(button(page, "Download JSON backup")).toBeVisible();
  page.on("dialog", (d) => d.accept());
  await button(page, "Reset all data").click();
  await button(page, "Open my wallet").click();
  await backupScreen();
  const chooser = page.waitForEvent("filechooser");
  await button(page, "Choose backup").click();
  await (
    await chooser
  ).setFiles({ name: "wallet.json", mimeType: "application/json", buffer });
  await expect(page.getByText(/Cleo · AUD/)).toBeVisible();
  await button(page, "Replace with this backup").click();
  await expect(button(page, "Play with Cleo")).toBeVisible();
});
