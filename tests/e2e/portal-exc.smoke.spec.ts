import { test, expect } from '@playwright/test';

test.describe('@smoke Portal EXC', () => {
    test('should open historico with stored session', async ({ page }) => {
        await page.goto('/historico');

        await expect(page).toHaveURL(/\/historico/i);

        const sideMenu = page.locator('ion-menu').first();
        await expect(
            sideMenu.locator('ion-item', { hasText: /crear gu[ií]as/i }).first()
        ).toBeVisible();
    });
});