import { Locator, expect } from '@playwright/test';

/**
 * Encapsula la interacción con selectores acoplados a modales de búsqueda asíncrona.
 * Ideal para listas de clientes o estaciones muy largas que requieren tipear antes de seleccionar.
 *
 * @class SearchableSelect
 */
export class SearchableSelect {
    /**
     * @param {Locator} trigger - El botón o input inicial que lanza visualmente el modal.
     * @param {Locator} modalContainer - El nodo padre `.modal` que contiene el input text real y la lista.
     */
    constructor(
        private readonly trigger: Locator,
        private readonly modalContainer: Locator
    ) { }

    /**
     * Extrae dinámicamente el campo de texto interno del modal de búsqueda.
     * @private
     * @returns {Locator}
     */
    private get searchInput(): Locator {
        return this.modalContainer.locator('#searchInput');
    }

    /**
     * Dispara el dropdown y ejecuta la búsqueda acoplada secuencialmente.
     * @param {string} value - El texto a buscar en el input.
     * @returns {Promise<void>}
     */
    async select(value: string) {
        await this.trigger.click();
        await this.searchAndSelect(value);
    }

    /**
     * Realiza la búsqueda textual, maneja reintentos ante estados de carga (spinners),
     * y selecciona la opción que coincida exactamente con la búsqueda (insensible a mayúsculas).
     * @param {string} value - El texto descriptivo de la opción buscada.
     * @returns {Promise<void>}
     * @throws {Error} Si tras 5 intentos (con reescritos) la opción nunca cargó en el DOM.
     */
    async searchAndSelect(value: string) {
        await expect(this.searchInput).toBeVisible();

        await this.searchInput.clear();
        await this.searchInput.fill(value);

        const option = this.modalContainer.locator('.list-group-item', { hasText: new RegExp(`^${value}$`, 'i') });
        const loadingOrEmptyState = this.modalContainer.locator('.list-group-item.text-center');

        let optionFound = false;
        for (let i = 0; i < 5; i++) {
            if (await option.isVisible()) {
                optionFound = true;
                break;
            }

            if (await loadingOrEmptyState.isVisible({ timeout: 1000 }).catch(() => false)) {
                await this.searchInput.clear();
                await this.searchInput.fill(value);
            }

            await this.searchInput.page().waitForTimeout(2000);
        }

        if (!optionFound) {
            throw new Error(`Timeout finding option: "${value}"`);
        }

        await option.click();
        await expect(this.modalContainer).toBeHidden();
    }
}
