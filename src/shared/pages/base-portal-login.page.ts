import { Locator, Page, expect } from '@playwright/test';
import { BasePortalPage } from './base-portal.page';
import { ListSelector } from '../components/list-selector.component';

/**
 * Clase base abstracta para las páginas de Login de los portales de Forza.
 * Proporciona los locators base nativos y comportamientos comunes de autenticación
 * que son compartidos entre el Portal Individual, Express Center, Courier, etc.
 *
 * @abstract
 * @class BasePortalLoginPage
 * @extends {BasePortalPage}
 */
export abstract class BasePortalLoginPage extends BasePortalPage {
    /**
     * Componente reutilizable para manejar listas desplegables, 
     * utilizado específicamente para la selección de países.
     * @protected
     * @type {ListSelector}
     */
    protected readonly countryList: ListSelector;

    /**
     * Crea una instancia de BasePortalLoginPage.
     * @param {Page} page - Instancia de Playwright Page.
     */
    constructor(page: Page) {
        super(page);
        this.countryList = new ListSelector(this.page.locator('body'), 'div.cursor-pointer');
    }

    /**
     * Locator para el campo de entrada del correo electrónico o nombre de usuario.
     * Utiliza el placeholder nativo HTML para localizar el elemento.
     * @protected
     * @returns {Locator}
     */
    protected get userInput(): Locator {
        return this.page.getByPlaceholder(/ingresar usuario/i);
    }

    /**
     * Locator para el campo de entrada de la contraseña.
     * Utiliza el placeholder nativo HTML para localizar el elemento.
     * @protected
     * @returns {Locator}
     */
    protected get passwordInput(): Locator {
        return this.page.getByPlaceholder(/ingresar contrase/i);
    }

    /**
     * Locator para el botón principal de envío del formulario de inicio de sesión.
     * Busca semánticamente por el rol 'button' con el texto visible 'iniciar sesión'.
     * @protected
     * @returns {Locator}
     */
    protected get submitButton(): Locator {
        return this.page.getByRole('button', { name: /iniciar sesi[oó]n/i });
    }

    /**
     * Espera a que el campo de usuario sea visible y luego ingresa el correo proporcionado.
     * @param {string} email - Correo electrónico a ingresar.
     * @returns {Promise<void>}
     */
    async fillUsername(email: string) {
        await expect(this.userInput).toBeVisible();
        await this.userInput.fill(email);
    }

    /**
     * Espera a que el campo de contraseña sea visible y luego ingresa la contraseña proporcionada.
     * @param {string} pass - Contraseña a ingresar.
     * @returns {Promise<void>}
     */
    async fillPassword(pass: string) {
        await expect(this.passwordInput).toBeVisible();
        await this.passwordInput.fill(pass);
    }

    /**
     * Método orquestador para llenar ambos campos de credenciales de una sola vez.
     * @param {string} email - Correo electrónico del usuario.
     * @param {string} pass - Contraseña del usuario.
     * @returns {Promise<void>}
     */
    async fillCredentials(email: string, pass: string) {
        await this.fillUsername(email);
        await this.fillPassword(pass);
    }

    /**
     * Realiza un click en el botón de iniciar sesión. 
     * Se asegura previamente de que el botón es visible y está habilitado (no interactuable si faltan datos).
     * Espera además que las solicitudes de red se resuelvan (networkidle) después del click.
     * @returns {Promise<void>}
     */
    async submitLogin() {
        await expect(this.submitButton).toBeVisible();
        await expect(this.submitButton).toBeEnabled();

        await Promise.all([
            this.page.waitForLoadState('networkidle'),
            this.submitButton.click(),
        ]);
    }

    /**
     * Aserción que verifica estrictamente que el botón de Iniciar Sesión se encuentre deshabilitado en el DOM.
     * Utilizado en validaciones negativas (campos vacíos o inválidos).
     * @returns {Promise<void>}
     */
    async assertSubmitButtonIsDisabled() {
        await expect(this.submitButton).not.toBeEnabled();
    }

    /**
     * Flujo completo de inicio de sesión: llena credenciales y hace submit.
     * @param {string} email - Correo electrónico.
     * @param {string} pass - Contraseña.
     * @returns {Promise<void>}
     */
    async loginWithCredentials(email: string, pass: string) {
        await this.fillCredentials(email, pass);
        await this.submitLogin();
    }

    /**
     * Selecciona compulsivamente el país en el dropdown inicial.
     * @param {string} country - Nombre exacto del país a seleccionar (ej. "Guatemala").
     * @returns {Promise<void>}
     */
    async selectCountry(country: string) {
        await this.countryList.select(this.exactTextRegex(country));
    }

    /**
     * Mismo comportamiento que selectCountry, pero condicional. 
     * Si la lista de países no existe en el DOM (porque ya se seleccionó antes o se obvió), no falla.
     * @param {string} country - Nombre exacto del país a seleccionar.
     * @returns {Promise<void>}
     */
    async selectCountryIfPresent(country: string) {
        if (await this.countryList.count() > 0) {
            await this.countryList.select(this.exactTextRegex(country));
        }
    }
}