import { expect, test } from '@playwright/test';

test.describe('Auth guards, form validation, and security states', () => {
  test('unauthenticated access to /erp and /admin shows auth gate without exposing tenant data', async ({
    page,
  }) => {
    const consoleErrors: string[] = [];
    const pageErrors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        consoleErrors.push(msg.text());
      }
    });
    page.on('pageerror', (err) => pageErrors.push(err.message));

    // /erp auth gate
    await page.goto('/erp');
    const erpGate = page.getByRole('region', { name: 'Sign in required' });
    await expect(erpGate).toBeVisible();
    await expect(page.getByRole('heading', { level: 1, name: 'Sign In Required' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Continue as Demo Admin' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Sign In to Workspace' })).toBeVisible();

    await expect(page.locator('aside[aria-label="ERP Navigation"]')).toHaveCount(0);
    await expect(page.locator('table')).toHaveCount(0);
    await expect(page.getByText(/BDT\s[\d,]+/)).toHaveCount(0);

    const erpNoOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth + 1,
    );
    expect(erpNoOverflow, 'Horizontal overflow detected on /erp auth gate').toBe(true);

    // /admin auth gate
    await page.goto('/admin');
    const adminGate = page.getByRole('region', { name: 'Super Admin sign in required' });
    await expect(adminGate).toBeVisible();
    await expect(
      page.getByRole('heading', { level: 1, name: 'Platform Admin Access' }),
    ).toBeVisible();
    await expect(page.getByRole('button', { name: 'Continue as Demo Super Admin' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Sign In to Platform' })).toBeVisible();

    await expect(page.locator('aside[aria-label="Super Admin Navigation"]')).toHaveCount(0);
    await expect(page.locator('table')).toHaveCount(0);
    await expect(page.getByText(/BDT\s[\d,]+/)).toHaveCount(0);

    const adminNoOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth + 1,
    );
    expect(adminNoOverflow, 'Horizontal overflow detected on /admin auth gate').toBe(true);

    expect(consoleErrors).toEqual([]);
    expect(pageErrors).toEqual([]);
  });

  test('/sign-in shows inline validation error on empty submit and Quick Demo Sign-In routes to /erp', async ({
    page,
  }) => {
    const consoleErrors: string[] = [];
    const pageErrors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        consoleErrors.push(msg.text());
      }
    });
    page.on('pageerror', (err) => pageErrors.push(err.message));

    await page.goto('/sign-in');
    await expect(
      page.getByRole('heading', { level: 2, name: 'Sign In to Your Account' }),
    ).toBeVisible();

    // Empty submit shows inline validation error
    await page.getByRole('button', { name: 'Sign In', exact: true }).click();
    await expect(page.locator('.auth-banner-error')).toContainText(
      'Please enter a valid work email address.',
    );
    await expect(page).toHaveURL(/\/sign-in$/);

    // Quick Demo Sign-In routes cleanly to /erp
    await page.getByRole('button', { name: 'Quick Demo Sign-In (Ahmed Rahman)' }).click();
    await expect(page).toHaveURL(/\/erp$/);
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Good Morning, Ahmed');

    const noOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth + 1,
    );
    expect(noOverflow, 'Horizontal overflow detected after demo sign-in').toBe(true);

    expect(consoleErrors).toEqual([]);
    expect(pageErrors).toEqual([]);
  });

  test('/sign-up validates required fields, weak password, and terms checkbox before submission', async ({
    page,
  }) => {
    const consoleErrors: string[] = [];
    const pageErrors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        consoleErrors.push(msg.text());
      }
    });
    page.on('pageerror', (err) => pageErrors.push(err.message));

    await page.goto('/sign-up');
    await expect(
      page.getByRole('heading', { level: 2, name: 'Create Your Account' }),
    ).toBeVisible();

    const submitButton = page.getByRole('button', { name: 'Create Account' });
    const alert = page.locator('.auth-banner-error');

    // Required full name
    await submitButton.click();
    await expect(alert).toContainText('Please enter your full name.');
    await expect(page).toHaveURL(/\/sign-up$/);

    // Invalid email
    await page.getByLabel(/Full Name/).fill('Ahmed Rahman');
    await page.getByLabel(/Email Address/).fill('not-an-email');
    await submitButton.click();
    await expect(alert).toContainText('Please enter a valid email address.');
    await expect(page).toHaveURL(/\/sign-up$/);

    // Invalid phone number
    await page.getByLabel(/Email Address/).fill('ahmed@abctrading.com');
    await page.getByLabel(/Phone Number/).fill('12345');
    await submitButton.click();
    await expect(alert).toContainText('Please enter a valid Bangladesh mobile number after +880.');
    await expect(page).toHaveURL(/\/sign-up$/);

    // Weak password
    await page.getByLabel(/Phone Number/).fill('1712345678');
    await page.getByLabel(/^Password\*/).fill('weak');
    await submitButton.click();
    await expect(alert).toContainText('Please satisfy all password guidelines before continuing.');
    await expect(page).toHaveURL(/\/sign-up$/);

    // Mismatched passwords
    await page.getByLabel(/^Password\*/).fill('StrongPass@1');
    await page.getByLabel(/Confirm Password/).fill('DifferentPass@1');
    await submitButton.click();
    await expect(alert).toContainText('Passwords do not match.');
    await expect(page).toHaveURL(/\/sign-up$/);

    // Unchecked terms checkbox
    await page.getByLabel(/Confirm Password/).fill('StrongPass@1');
    const termsCheckbox = page.locator('#signup-terms');
    await termsCheckbox.uncheck();
    await expect(termsCheckbox).not.toBeChecked();
    await submitButton.click();
    await expect(alert).toContainText('Please agree to the Terms of Service and Privacy Policy.');
    await expect(page).toHaveURL(/\/sign-up$/);

    const noOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth + 1,
    );
    expect(noOverflow, 'Horizontal overflow detected on /sign-up').toBe(true);

    expect(consoleErrors).toEqual([]);
    expect(pageErrors).toEqual([]);
  });

  test('/access-denied toggles between 403 and Module Locked states, and /offline renders cleanly', async ({
    page,
  }) => {
    const consoleErrors: string[] = [];
    const pageErrors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        consoleErrors.push(msg.text());
      }
    });
    page.on('pageerror', (err) => pageErrors.push(err.message));

    // /access-denied state switching
    await page.goto('/access-denied');
    await expect(
      page.getByRole('heading', { level: 2, name: '403 — Access Restricted' }),
    ).toBeVisible();
    await expect(page.getByText('Finance & VAT Controller (accounting.post)')).toBeVisible();

    await page.getByRole('button', { name: 'Module Locked (Plan Upgrade)' }).click();
    await expect(
      page.getByRole('heading', { level: 2, name: 'Module Locked on Current Plan' }),
    ).toBeVisible();
    await expect(page.getByText('Professional Plan (BDT 7,500/mo) or higher')).toBeVisible();

    await page.getByRole('button', { name: 'Permission Denied (403)' }).click();
    await expect(
      page.getByRole('heading', { level: 2, name: '403 — Access Restricted' }),
    ).toBeVisible();

    const accessDeniedNoOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth + 1,
    );
    expect(accessDeniedNoOverflow, 'Horizontal overflow detected on /access-denied').toBe(true);

    // /offline renders cleanly
    await page.goto('/offline');
    await expect(
      page.getByRole('heading', { level: 2, name: 'Network or Session Interrupted' }),
    ).toBeVisible();
    await expect(page.getByRole('status')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Retry Connection' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Sign In Again' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Return to ERP Workspace' })).toBeVisible();

    const offlineNoOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth + 1,
    );
    expect(offlineNoOverflow, 'Horizontal overflow detected on /offline').toBe(true);

    expect(consoleErrors).toEqual([]);
    expect(pageErrors).toEqual([]);
  });
});
