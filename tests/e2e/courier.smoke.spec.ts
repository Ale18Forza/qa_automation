import { test, expect } from '@playwright/test';

test.describe('@smoke Courier', () => {
    test('home visible', async ({ page }) => {
        await page.goto('/');

        // Señal post-login estable
        await expect(page.getByText(/Recolecciones|Entregas|Devoluciones/i).first())
            .toBeVisible({ timeout: 20_000 });
    });
});