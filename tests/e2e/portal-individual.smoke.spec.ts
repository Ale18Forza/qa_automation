import { test, expect } from '@playwright/test';

test.describe('@smoke Portal Individual', () => {
    test('should open dashboard with stored session', async ({ page }) => {
        await page.goto('/design/dashboard');

        await expect(page).toHaveURL(/\/design\/dashboard/i);
        await expect(page.locator('app-layout, app-sidebar, app-root').first()).toBeVisible();
        await expect(page.getByText(/Mis Envíos/i)).toBeVisible();
    });
});