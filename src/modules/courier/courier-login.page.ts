import { Page, Locator, expect } from '@playwright/test';
import { Country } from '@/config/countries.config';
import { CustomSelect } from '../../shared/components/custom-select.component';

/**
 * Page Object Model para la aplicación Courier App.
 * Maneja interacciones complejas como la selección de país, el requerimiento de OTPs
 * a través de un número de teléfono, y el login hacia la pantalla de Recolecciones/Entregas.
 *
 * @class CourierLoginPage
 */
export class CourierLoginPage {
    /**
     * Instancia de CustomSelect para manejar listas desplegables.
     * @private
     * @type {CustomSelect}
     */
    private readonly countrySelect: CustomSelect;

    /**
     * @param {Page} page - Instancia inyectada de Playwright Page.
     */
    constructor(private readonly page: Page) {
        this.countrySelect = new CustomSelect(
            this.page.locator('#selectedOption'),
            this.page.locator('#optionsList')
        );
    }

    // =========================
    // Locators
    // =========================

    // =========================
    // Locators
    // =========================

    /**
     * Locator para el input del número telefónico.
     * @private
     * @returns {Locator}
     */
    private get phoneInput(): Locator {
        return this.page.locator('#inputPhone');
    }

    /**
     * Locator para el botón de enviar o solicitar el código de OTP vía SMS.
     * @private
     * @returns {Locator}
     */
    private get requestOtpButton(): Locator {
        return this.page.locator('button.generateToken, button.btn.generateToken');
    }

    /**
     * Locator para el spinner o indicador visual cuando se está esperando respuesta de red del OTP.
     * @private
     * @returns {Locator}
     */
    private get generatingTokenIndicator(): Locator {
        return this.page.locator('#loadingToken');
    }

    /**
     * Locator que engloba un arreglo de cajas de texto para OTPs divididos en múltiples dígitos.
     * @private
     * @returns {Locator}
     */
    private get otpInputs(): Locator {
        return this.page.locator('input[id^="inputToken"]');
    }

    /**
     * Locator de respaldo para cuando el panel de OTP renderiza un solo campo genérico de texto.
     * @private
     * @returns {Locator}
     */
    private get otpSingleInputFallback(): Locator {
        return this.page.getByRole('textbox').last();
    }

    /**
     * Locator para el botón final de confirmación técnica que manda el OTP ingresado.
     * @private
     * @returns {Locator}
     */
    private get submitOtpButton(): Locator {
        return this.page.locator('#buttonLogin');
    }

    /**
     * Señal de verificación post-login, confirma que el dashboard cargó si dice Recolecciones o similares.
     * @private
     * @returns {Locator}
     */
    private get homeSignal(): Locator {
        return this.page.getByText(/Recolecciones|Entregas|Devoluciones/i).first();
    }

    // =========================
    // Navigation
    // =========================
    // =========================
    // Navigation
    // =========================

    /**
     * Navega a la raíz del proyecto Courier.
     * Resuelve hacia el baseURL asignado al proyecto de playwright (COURIER_BASE_URL).
     * @returns {Promise<void>}
     */
    async open() {
        await this.page.goto('/');
    }

    // =========================
    // Actions
    // =========================

    /**
     * Selección determinística por código de país (GT/HN/SV).
     * Si el dropdown no existe en algún ambiente específico y está preseleccionado, ignora graciosamente la acción.
     * @param {Country} country - Objeto de Configuración del enum Country.
     * @returns {Promise<void>}
     */
    async selectCountryIfPresent(country: Country) {
        if (!(await this.countrySelect.isVisible())) return;
        await this.countrySelect.select(country, 'data-country');
    }

    /**
     * Flujo inicial de Login OTP: Llena el teléfono y despacha la petición POST.
     * @param {string} phone - String de números para teléfono válido o white-listado.
     * @returns {Promise<void>}
     */
    async requestOtp(phone: string) {
        await expect(this.phoneInput).toBeVisible();
        await this.phoneInput.fill(phone);

        await expect(this.requestOtpButton).toBeVisible();
        await expect(this.requestOtpButton).toBeEnabled();
        await this.requestOtpButton.click();

        // Si aparece el loader, espera a que desaparezca
        if (await this.generatingTokenIndicator.isVisible().catch(() => false)) {
            await expect(this.generatingTokenIndicator).toBeHidden({ timeout: 20_000 });
        }

        const count = await this.otpInputs.count();

        if (count > 1) {
            await expect(this.otpInputs.first()).toBeVisible({ timeout: 10_000 });
        } else {
            await expect(this.otpSingleInputFallback).toBeVisible({ timeout: 10_000 });
        }
    }

    /**
     * Escribe un token numérico OTP en la pantalla dinámicamente.
     * El framework maneja si el DOM carga múltiples cajas de texto (un dígito por input) o una sola genérica.
     * @param {string} otp - Token de 4 o 6 dígitos.
     * @returns {Promise<void>}
     * @throws {Error} Si el formato provisto o recibido no cuenta con números válidos.
     */
    async fillOtp(otp: string) {
        const digits = otp.replace(/\D/g, '').split('');
        if (!digits.length) throw new Error(`OTP inválido: "${otp}"`);

        const inputs = this.otpInputs;
        const count = await inputs.count();

        // CASO NORMAL (6 inputs o 4)
        if (count >= 4) {
            for (let i = 0; i < Math.min(count, digits.length); i++) {
                await inputs.nth(i).fill(digits[i]);
            }
            return;
        }

        // FALLBACK (un solo input)
        await this.otpSingleInputFallback.fill(otp);
    }

    /**
     * Hace final submit del código para autenticar la sesión temporal.
     * @returns {Promise<void>}
     */
    async submitOtp() {
        await expect(this.submitOtpButton).toBeVisible();
        await expect(this.submitOtpButton).toBeEnabled({ timeout: 20_000 });
        await this.submitOtpButton.click();
    }

    /**
     * Valida que la sesión progresó a la Home de Courier, asumiendo su visualización.
     * @returns {Promise<void>}
     */
    async assertLoggedIn() {
        await expect(this.homeSignal).toBeVisible({ timeout: 20_000 });
    }

    /**
     * Método orquestador de alto nivel para loguear en Courier directamente.
     * Ideal para setup fixtures.
     * @param {{ country?: Country; phone: string; otp: string }} params - Data a usar.
     * @returns {Promise<void>}
     */
    async loginWithOtp(params: { country?: Country; phone: string; otp: string }) {
        if (params.country) await this.selectCountryIfPresent(params.country);
        await this.requestOtp(params.phone);
        await this.fillOtp(params.otp);
        await this.submitOtp();
        await this.assertLoggedIn();
    }
}