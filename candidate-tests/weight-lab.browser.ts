import { expect, test } from '@playwright/test';
import { execFileSync } from 'node:child_process';
import { readFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
import axe from 'axe-core';

const lab = pathToFileURL(resolve('core/examples/weight-lab.html')).href;

test('the offline lab exports seven CLI inputs and uses no remote services', async ({ page }) => {
  const requests: string[] = [];
  page.on('request', req => { if (/^https?:/.test(req.url())) requests.push(req.url()); });
  await page.goto(lab);
  const expected = JSON.parse(await readFile('core/examples/synthetic.json', 'utf8'));
  const lead = page.getByRole('status');
  await expect(lead).toContainText('Cedar leads by 5.00');
  for (let w = 1; w <= 7; w++) {
    await page.getByRole('radio', { name: String(w), exact: true }).click();
    const pending = page.waitForEvent('download');
    await page.getByRole('link', { name: 'Download input JSON' }).click();
    const download = await pending;
    expect(download.suggestedFilename()).toBe('weights-' + w + '.json');
    const file = await download.path();
    expected.metrics[0].weight = w;
    expect(JSON.parse(await readFile(file, 'utf8'))).toEqual(expected);
    const result = JSON.parse(execFileSync(process.execPath, ['core/cli.js', 'compare', file], { encoding:'utf8' }));
    for (const { id, score } of result.ranked) {
      await expect(page.locator('#' + id)).toHaveText(score.toFixed(2));
    }
    await expect(lead).toContainText(w < 5 ? 'Cedar leads' : w === 5 ? 'A tie' : 'Birch leads');
  }
  await page.getByRole('button', { name: 'Reset to 3' }).click();
  await expect(page.getByRole('radio', { name: '3' })).toBeChecked();
  await page.getByRole('radio', { name: '3' }).focus();
  await page.keyboard.press('ArrowRight');
  await expect(page.getByRole('radio', { name: '4' })).toBeChecked();
  await page.locator('summary').click();
  await expect(page.locator('#command')).toContainText('compare weights-4.json');
  await page.addScriptTag({ content: axe.source });
  const report = await page.evaluate('axe.run()') as { violations: { id: string }[] };
  expect(report.violations.map(issue => issue.id)).toEqual([]);
  expect(requests).toEqual([]);
});

for (const width of [320, 768, 1280]) {
  test('lab fits ' + width + 'px with keyboard focus, dark mode and reduced motion', async ({ page }) => {
    await page.setViewportSize({ width, height:800 });
    await page.emulateMedia({ reducedMotion:'reduce', colorScheme:'dark' });
    await page.goto(lab);
    await page.keyboard.press('Tab');
    await expect(page.getByRole('radio', { name:'3' })).toBeFocused();
    await page.keyboard.press('End');
    await expect(page.getByRole('status')).toContainText('Birch leads');
    await expect(page.getByRole('radio', { name:'7' })).toBeFocused();
    await page.keyboard.press('Home');
    await expect(page.getByRole('radio', { name:'1' })).toBeChecked();
    await expect(page.getByRole('radio', { name:'1' })).toBeFocused();
    await page.locator('summary').click();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
  });
}
