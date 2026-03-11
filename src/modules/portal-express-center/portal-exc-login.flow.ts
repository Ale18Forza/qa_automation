import { Page } from '@playwright/test';
import { PortalExcLoginPage } from './portal-exc-login.page';

/**
 * Capa de abstracción "Flow" para el portal de Express Center.
 * Agrupa múltiples interacciones de Page Objects individuales para conformar
 * macros complejas legibles para los bloques `test()`.
 *
 * @class PortalExcLoginFlow
 */
export class PortalExcLoginFlow {
    /**
     * @param {Page} page - Playwright page pasada por referencia desde la suite de pruebas.
     */
    constructor(private readonly page: Page) { }

    /**
     * Secuencia de Login de extremo a extremo (E2E) para Express Center.
     * Pasos que orquesta:
     * 1. Navega a /login-exc.
     * 2. Interactúa con el combo desplegable del país.
     * 3. Ingresa credenciales texto plano.
     * 4. Llama indirectamente al IonSearchbar interno en POM para seleccionar "Estación".
     * 5. Asegura (assert) explícitamente haber aterrizado en dashboard histórico.
     * 
     * @param {{ countryName: string; email: string; pass: string; station: string }} params 
     * @returns {Promise<void>}
     */
    async login(params: { countryName: string; email: string; pass: string; station: string }) {
        const p = new PortalExcLoginPage(this.page);

        await p.open();
        await p.selectCountry(params.countryName);
        await p.login(params.email, params.pass, params.station);
        await p.assertLoggedIn();
    }
}