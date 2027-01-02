import { expect, test } from '@playwright/test';

const ERP_CORE_ROUTES = [
  '/erp',
  '/erp/sales',
  '/erp/crm',
  '/erp/pos',
  '/erp/inventory',
  '/erp/procurement',
  '/erp/finance',
  '/erp/hr',
  '/erp/analytics',
  '/admin',
];

test('ERP overview auth gate, dynamic greeting, translation, date switch & actions', async ({
  page,
}) => {
  const errors: string[] = [];
  page.on('pageerror', (err) => errors.push(err.message));

  await page.goto('/erp');
  await page.getByRole('button', { name: 'Continue as Demo Admin' }).click();

  await expect(page.getByRole('heading', { level: 1 })).toContainText('Good Morning, Ahmed');

  // Switch date snapshot -> KPI changes
  await page.getByLabel('Dashboard date').selectOption('month');
  await expect(page.getByText('BDT 72,40,000').first()).toBeVisible();

  // Quick Actions menu opens cleanly
  await page.getByRole('button', { name: '+ Quick Actions' }).click();
  await expect(page.getByRole('link', { name: '+ Create Sales Order' })).toBeVisible();
  await page.getByRole('button', { name: 'Close', exact: true }).click();

  // Approve pending request
  await page.getByRole('button', { name: 'Approve' }).first().click();
  await expect(page.getByRole('status')).toContainText('Approved: PR-2026-1184');

  // Live EN -> বাংলা translation
  await page.getByRole('button', { name: 'Switch language to Bangla' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toContainText('সুপ্রভাত, Ahmed');
  await expect(page.getByText('আয়ের সারসংক্ষেপ')).toBeVisible();
  await page.getByRole('button', { name: 'Switch language to English' }).click();

  // No horizontal overflow
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(
    true,
  );
  expect(errors).toEqual([]);
});

test('all core ERP and Admin routes load cleanly with zero horizontal overflow', async ({
  page,
}) => {
  const errors: string[] = [];
  page.on('pageerror', (err) => errors.push(err.message));

  await page.goto('/erp');
  await page.getByRole('button', { name: 'Continue as Demo Admin' }).click();

  for (const route of ERP_CORE_ROUTES) {
    await page.goto(route);
    await expect(page.locator('main')).toBeVisible();
    const noOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth + 1,
    );
    expect(noOverflow, `Horizontal overflow detected on ${route}`).toBe(true);
  }
  expect(errors).toEqual([]);
});
