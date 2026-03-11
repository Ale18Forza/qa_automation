import { Locator, expect } from '@playwright/test';

/**
 * Encapsula la interacción con selectores personalizados tipo dropdown
 * que estructuralmente se componen de un gatillo/trigger que invoca un modal
 * y una lista renderizada (#optionsList).
 *
 * @class CustomSelect
 */
export class CustomSelect {
    /**
     * Crea un componente acoplado al trigger y al frame de la lista.
     * @param {Locator} trigger - El botón o selector primario que abre la vista.
     * @param {Locator} optionsContainer - El contenedor que engloba la lista de opciones.
     */
    constructor(
        private readonly trigger: Locator,
        private readonly optionsContainer: Locator
    ) { }

    /**
     * Genera un localizador que englobe la clase compartida `.custom-option` dentro del contenedor.
     * @private
     * @returns {Locator}
     */
    private get options(): Locator {
        return this.optionsContainer.locator('.custom-option');
    }

    /**
     * Despliega la lista y hace click lógico en la opción deseada determinando la estrategia de búsqueda.
     * Fallback por inner text si no se especifica un atributo exacto.
     * @param {string} value - El valor esperado o ID (por ejemplo "GT" o literal "Guatemala").
     * @param {string} [attrName] - Atributo HTML alternativo a evaluar en caso de no usar búsquedas por el InnerText. (Ej. data-country).
     * @returns {Promise<void>}
     */
    async select(value: string, attrName?: string) {
        await this.trigger.click();

        // Esperar a que las opciones sean visibles
        await expect(this.options.first()).toBeVisible({ timeout: 5000 });

        let option: Locator;
        if (attrName) {
            const page = this.trigger.page();
            option = this.optionsContainer.locator(`[${attrName}="${value}"]`).first();
        } else {
            option = this.options.filter({ hasText: new RegExp(value, 'i') }).first();
        }

        await expect(option).toBeVisible();
        await option.click();
    }

    /**
     * Verifica la visibilidad global del selector asegurando que su Trigger esté dispuesto.
     * @returns {Promise<boolean>} True si el trigger renderiza, false si no o da timeout.
     */
    async isVisible(): Promise<boolean> {
        return await this.trigger.isVisible().catch(() => false);
    }
}
