import { Page, Locator, expect } from '@playwright/test';
import { BasePortalPage } from '../../shared/pages/base-portal.page';

/**
 * Page Object Model para la pantalla de "Mis Envíos" del Portal Individual.
 * Maneja la navegación hacia la cuadrícula del historial de guías, la búsqueda de un
 * número de guía específico y la aserción visual de su existencia en la tabla.
 *
 * @class PortalIndividualMisEnviosPage
 * @extends {BasePortalPage}
 */
export class PortalIndividualMisEnviosPage extends BasePortalPage {
    /**
     * Locator para el botón o enlace del menú principal que dice "Mis Envíos".
     * @type {Locator}
     */
    readonly menuMisEnvios: Locator;

    /**
     * Locator genérico para la caja de texto o buscador de tablas de datos.
     * Soporta diferentes variaciones de UI (por placeholder o type="search").
     * @type {Locator}
     */
    readonly searchInput: Locator;

    /**
     * Crea una instancia de PortalIndividualMisEnviosPage.
     * @param {Page} page - Instancia de Playwright Page.
     */
    constructor(page: Page) {
        super(page);

        this.menuMisEnvios = page.getByText('Mis Envíos', { exact: true });
        this.searchInput = page.getByPlaceholder(/Buscar/i).or(page.locator('input[type="search"]')).first();
    }

    /**
     * Hace clic en el menú "Mis Envíos" tras comprobar que no existen loaders bloqueando.
     * @returns {Promise<void>}
     */
    async goToMisEnvios() {
        await this.waitForLoaders();
        await this.menuMisEnvios.click();
        await this.waitForLoaders();
    }

    /**
     * Ingresa texto numérico de la guía en el buscador de la tabla conectada.
     * @param {string} guideNumber - El identificador de la guía (ej. FD12345).
     * @returns {Promise<void>}
     */
    async searchGuide(guideNumber: string) {
        await this.searchInput.fill(guideNumber);
        await this.waitForLoaders();
    }

    /**
     * Asegura contundentemente que la guía aparezca listada de forma explícita en la tabla resultante.
     * @param {string} guideNumber - Número de la guía buscada.
     * @returns {Promise<void>}
     */
    async verifyGuideInList(guideNumber: string) {
        const guideCell = this.page.getByText(guideNumber, { exact: true });
        await expect(guideCell).toBeVisible();
    }
}
