import { expect, test } from '@playwright/test';

test('renders the labelled synthetic snapshot without browser network calls', async ({ page }) => {
  const requests: string[] = [];
  page.on('request', request => {
    if (request.resourceType() === 'fetch' || request.resourceType() === 'xhr') requests.push(request.url());
  });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await expect(page.getByText('Synthetic demo snapshot', { exact: true })).toBeVisible();
  await page.getByText('Data & boundaries', { exact: true }).click();
  await expect(page.getByText('Every displayed model, score, interval, count, licence label, and date is synthetic.', { exact: false })).toBeVisible();
  await page.getByRole('button', { name: /Orbit Demo/i }).first().click();
  await expect(page.getByRole('dialog', { name: 'Model details' })).toBeVisible();
  expect(requests).toEqual([]);
});
