import { Page } from '@playwright/test';
import { PortalIndividualLoginPage } from './portal-individual-login.page';

/**
 * Macro "Flow" base de inicio de sesión orientado al Portal Individual.
 * Permite instanciar flujos secuenciales repetitivos de Login como un solo mandato de test().
 *
 * @class PortalIndividualLoginFlow
 */
export class PortalIndividualLoginFlow {
    /**
     * @param {Page} page - Instancia en curso de Playwright inyectada por el Runner.
     */
    constructor(private readonly page: Page) { }

    /**
     * Login End-to-End en el Portal Individual (resuelve pre-pantalla de país mandatoriamente).
     * @param {{ countryName: string; email: string; pass: string; loginPath: string }} params - Configuraciones relativas al test o ambiente en ejecución.
     * @returns {Promise<void>}
     */
    async login(params: { countryName: string; email: string; pass: string; loginPath: string }) {
        const p = new PortalIndividualLoginPage(this.page);

        await p.open(params.loginPath);
        await p.selectCountry(params.countryName);
        await p.login(params.email, params.pass);
        await p.assertLoggedIn();
    }
}