import { Page, Locator, expect } from '@playwright/test';

/**
 * Clase fundacional que provee métodos transversales (esperas de red, aserciones de URL, cierres de loaders)
 * para todas las páginas o vistas del ecosistema de portales Forza.
 *
 * @abstract
 * @class BasePortalPage
 */
export abstract class BasePortalPage {
    /**
     * @param {Page} page - Instancia inyectada de Playwright Page
     */
    constructor(protected readonly page: Page) { }

    /**
     * Utilidad que escapa caracteres especiales de un texto plano para convertirlo en una Expresión Regular exacta.
     * Útil cuando buscamos coincidencias estrictas de cadenas que contienen caracteres como '.', '(', o '/'.
     * @protected
     * @param {string} text - El texto a convertir a Regex.
     * @returns {RegExp} Expresión regular ajustada con inicio (^) y fin ($) ignorando mayúsculas/minúsculas.
     */
    protected exactTextRegex(text: string): RegExp {
        const escaped = text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        return new RegExp(`^${escaped}$`, 'i');
    }

    /**
     * Espera a que la URL actual de la página concuerde con un patrón RegExp antes del timeout estipulado.
     * @protected
     * @param {RegExp} pattern - Expresión regular de la ruta.
     * @param {number} [timeout=30000] - Tiempo máximo en milisegundos a esperar.
     * @returns {Promise<void>}
     */
    protected async assertUrlMatches(pattern: RegExp, timeout = 30_000) {
        await expect(this.page).toHaveURL(pattern, { timeout });
    }

    /**
     * Espera a que la URL actual de la página deje de concordar con un patrón RegExp.
     * Útil para asegurar que una redirección de salida se ha completado independientemente de a qué pantalla navegó.
     * @protected
     * @param {RegExp} pattern - Expresión regular de la ruta.
     * @param {number} [timeout=30000] - Tiempo máximo a esperar.
     * @returns {Promise<void>}
     */
    protected async assertUrlNotMatches(pattern: RegExp, timeout = 30_000) {
        await expect(this.page).not.toHaveURL(pattern, { timeout });
    }

    /**
     * Espera a que desaparezca el modal/overlay "Cargando información..."
     * - Si no existe, no hace nada.
     * - Si aparece, espera a que se oculte.
     */
    protected async waitForLoadingInfoToDisappear(timeout = 45_000) {
        const loading = this.page.getByText(/cargando informaci[oó]n/i).first();

        // Si nunca aparece, no bloqueamos el flujo
        const visible = await loading.isVisible().catch(() => false);
        if (!visible) return;

        await expect(loading).toBeHidden({ timeout });
    }

    /**
     * Espera a que desaparezcan los modales de SweetAlert2 que bloquean la pantalla.
     */
    protected async waitForSweetAlertToDisappear(timeout = 20_000) {
        const swal = this.page.locator('.swal2-container');
        if (await swal.isVisible()) {
            await expect(swal).toBeHidden({ timeout });
        }
    }

    /**
     * Espera a que el preloader de la aplicación desaparezca.
     */
    protected async waitForPreloaderToDisappear(timeout = 30_000) {
        const preloader = this.page.locator('.preloader');
        if (await preloader.isVisible()) {
            await expect(preloader).toBeHidden({ timeout });
        }
    }

    /**
     * Espera a que desaparezca cualquier indicador de carga conocido.
     */
    protected async waitForLoaders(timeout = 30_000) {
        await this.waitForSweetAlertToDisappear(timeout);
        await this.waitForPreloaderToDisappear(timeout);
        await this.waitForLoadingInfoToDisappear(timeout);
    }
}