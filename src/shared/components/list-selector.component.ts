import { Locator, expect } from '@playwright/test';

/**
 * Encapsula la interacción con listas de elementos seleccionables genéricas.
 * Utilizado mayormente para listas flotantes sin modal explícito como `div` iterables.
 *
 * @class ListSelector
 */
export class ListSelector {
    /**
     * @param {Locator} container - Nodo padre que envuelve la lista de elementos (ej. el body o el popover).
     * @param {string} itemSelector - Selector CSS o cadena para identificar los hijos (ej. 'div.item-class').
     */
    constructor(
        private readonly container: Locator,
        private readonly itemSelector: string
    ) { }

    /**
     * Hace coincidencia textual y selecciona un elemento clickeándolo.
     * @param {string | RegExp} text - El valor literal o patrón a buscar en los hijos del container.
     * @returns {Promise<void>}
     */
    async select(text: string | RegExp) {
        const option = this.container.locator(this.itemSelector, { hasText: text }).first();
        await expect(option).toBeVisible();
        await option.click();
    }

    /**
     * Comprueba si el contenedor madre de la lista se encuentra visible/renderizado.
     * @returns {Promise<boolean>} True si existe gráficamente, False si no o timeout.
     */
    async isVisible(): Promise<boolean> {
        return await this.container.isVisible().catch(() => false);
    }

    /**
     * Cuenta cúantos elementos coinciden con el `itemSelector` definido actualmente.
     * Utilizado para validaciones lógicas dinámicas o iteraciones de arrays.
     * @returns {Promise<number>} La cantidad de nodos encontrados.
     */
    async count(): Promise<number> {
        return await this.container.locator(this.itemSelector).count();
    }
}
