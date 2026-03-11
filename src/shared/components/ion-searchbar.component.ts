import { Locator } from '@playwright/test';

/**
 * Encapsula la interacción con `ion-searchbar` de Ionic.
 * Debido al Shadow DOM inherente de componentes web modernos,
 * provee un acceso seguro al input interno usando selectores escalonados.
 *
 * @class IonSearchbar
 */
export class IonSearchbar {
    /**
     * @param {Locator} root - El locator base que apunta al `<ion-searchbar>`.
     */
    constructor(private readonly root: Locator) { }

    /**
     * Accede programáticamente al input real embebido dentro del Shadow DOM de Ionic.
     * @private
     * @returns {Locator}
     */
    private get input(): Locator {
        // En Ionic, el input real está dentro del shadow DOM o ruteado internamente
        return this.root.locator('input');
    }

    /**
     * Llena el campo de búsqueda con el texto deseado sin presionar Enter.
     * @param {string} text - Texto a insertar en el campo de búsqueda.
     * @returns {Promise<void>}
     */
    async fill(text: string) {
        await this.input.fill(text);
    }

    /**
     * Llena el campo de búsqueda y simula presionar la tecla Enter para disparar búsquedas reactivas.
     * @param {string} text - String a consultar.
     * @returns {Promise<void>}
     */
    async search(text: string) {
        await this.fill(text);
        await this.input.press('Enter');
    }

    /**
     * Limpia el buscador simulando click en el botón nativo de clear visual (x).
     * @returns {Promise<void>}
     */
    async clear() {
        const clearButton = this.root.locator('.searchbar-clear-button');
        if (await clearButton.isVisible()) {
            await clearButton.click();
        }
    }

    /**
     * Expone el Locator raíz de manera pública para validaciones en los Page Objects superiores.
     * @readonly
     * @type {Locator}
     */
    get locator(): Locator {
        return this.root;
    }
}
