import { Page, expect, Locator } from '@playwright/test';
import { BasePortalLoginPage } from '../../shared/pages/base-portal-login.page';

/**
 * Page Object Model representativo de la pantalla de Login específica para el Portal Individual.
 * Hereda de la clase base `BasePortalLoginPage` e implementa locators y acciones exclusivas de este portal,
 * como la navegación a "Crear Cuenta", "Recuperar Contraseña" y validaciones de errores de interfaz.
 *
 * @class PortalIndividualLoginPage
 * @extends {BasePortalLoginPage}
 */
export class PortalIndividualLoginPage extends BasePortalLoginPage {
    /**
     * Crea una instancia de PortalIndividualLoginPage.
     * @param {Page} page - Instancia de Playwright Page.
     */
    constructor(page: Page) {
        super(page);
    }

    // =========================
    // Locators
    // =========================

    /**
     * Locator para el título del Dashboard, usado como aserción de login exitoso pleno.
     * @private
     * @returns {Locator}
     */
    private get dashboardTitle(): Locator {
        return this.page.getByText(/^Dashboard$/i);
    }

    /**
     * Locator para el enlace de dirigir hacia la pantalla de crear una nueva cuenta.
     * @private
     * @returns {Locator}
     */
    private get createAccountLink(): Locator {
        return this.page.getByRole('link', { name: /crear una cuenta/i });
    }

    /**
     * Locator para el enlace de olvidé mi contraseña.
     * @private
     * @returns {Locator}
     */
    private get recoverPasswordLink(): Locator {
        return this.page.getByRole('link', { name: 'Recuperar contraseña' });
    }

    /**
     * Locator para el banner/toast genérico cuando el backend lanza un error de autenticación.
     * @private
     * @returns {Locator}
     */
    private get globalErrorMessage(): Locator {
        return this.page.getByRole('heading', { name: 'Error al iniciar sesión' });
    }

    /**
     * Locator genérico para textos de error embebidos en el DOM debajo de campos de formularios (Angular validation).
     * @private
     * @returns {Locator}
     */
    private get requiredFieldError(): Locator {
        return this.page.locator('p.error');
    }

    // =========================
    // Navigation
    // =========================

    /**
     * Navega directamente hacia una ruta URL dada.
     * Este método inyecta dinamismo, permitiendo que la URL dependa del Country Configuration y no esté hardcodeada.
     * @param {string} path - URL relativa o absoluta hacia donde navegar (ej. '/login').
     * @returns {Promise<void>}
     */
    async open(path: string) {
        await this.page.goto(path);
    }

    // =========================
    // Actions
    // =========================

    /**
     * Expone públicamente la acción de hacer login utilizando credenciales estándar.
     * @param {string} email - Correo del cliente.
     * @param {string} pass - Contraseña plana.
     * @returns {Promise<void>}
     */
    async login(email: string, pass: string) {
        await this.loginWithCredentials(email, pass);
    }

    /**
     * Efectúa un click en el enlace para ir al formulario de registro.
     * @returns {Promise<void>}
     */
    async clickCreateAccount() {
        await this.createAccountLink.click();
    }

    /**
     * Efectúa un click en el enlace para solicitar recuperación de clave.
     * @returns {Promise<void>}
     */
    async clickRecoverPassword() {
        await this.recoverPasswordLink.click();
    }

    // =========================
    // Assertions
    // =========================

    /**
     * Valida integralmente que el usuario ha accedido a plataforma exitosamente.
     * Verifica que la URL haya cambiado a `/design/dashboard` y que el header renderice el título de Dashboard.
     * @returns {Promise<void>}
     */
    async assertLoggedIn() {
        await this.assertUrlMatches(/\/design\/dashboard/i);
        await expect(this.dashboardTitle).toBeVisible();
    }

    /**
     * Aserción que espera que un modal/alerta central provisto por respuesta Backend aparezca.
     * Lee el PopUp renderizado por SweetAlert para confirmar el texto esperado.
     * @param {string | RegExp} message - Frase o expresión regular que se espera visualizar dentro de la alerta.
     * @returns {Promise<void>}
     */
    async assertGlobalError(message: string | RegExp) {
        await expect(this.globalErrorMessage).toBeVisible();
        await expect(this.page.locator('.swal2-popup')).toContainText(message);
    }

    /**
     * Valida que un mensaje rojo de error de formulario (front-end validado localmente) se esté renderizando en pantalla.
     * Funciona tanto con cadenas de caracteres exactas como con expresiones regulares.
     * @param {string | RegExp} message - Texto exacto o regex de la restricción infringida (ej. "Campo inválido").
     * @returns {Promise<void>}
     */
    async assertRequiredFieldError(message: string | RegExp) {
        if (typeof message === 'string') {
            await expect(this.page.getByText(message, { exact: true })).toBeVisible();
        } else {
            await expect(this.requiredFieldError.filter({ hasText: message }).first()).toBeVisible();
        }
    }

    /**
     * Asegura que el usuario sigue bloqueado o atrapado en el formulario principal de Login, 
     * usualmente tras intentar enviar peticiones no autorizadas o inválidas.
     * @returns {Promise<void>}
     */
    async assertIsOnLoginPage() {
        // Comprueba que seguimos en el form de Login tras enviar data errónea
        await expect(this.submitButton).toBeVisible();
    }

    /**
     * Verifica que la pantalla inicial global antes de que el usuario elija su región está cargada plenamente.
     * Es ideal como comprobación pasiva (Smoke) de que el sitio está arriba e íntegro.
     * @returns {Promise<void>}
     */
    async assertWelcomeScreenVisible() {
        // Verifica que cargó la pantalla inicial (ej. donde pide país)
        await expect(this.page.getByText(/selecciona tu país/i)).toBeVisible();
    }
}