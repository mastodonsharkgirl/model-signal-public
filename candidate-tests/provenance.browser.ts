import { expect, test } from '@playwright/test';

for (const width of [390, 1440]) {
  test(`fixture provenance remains explicit in a comparison at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    const openRow = page.getByRole('row').getByRole('button', { name: /^Compare / });
    await openRow.first().click();
    await openRow.first().click();
    await page.getByRole('button', { name: 'Compare selected' }).click();
    const dialog = page.getByRole('dialog', { name: 'Compare models' });
    await dialog.getByText('Source details', { exact: true }).click();
    await expect(dialog.getByText(/bundled in the synthetic fixture/)).toBeVisible();
    await expect(dialog).not.toContainText(/Arena|CC BY|published rank/i);
    await expect(dialog.locator('a[href^="http"]')).toHaveCount(0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
  });
}
