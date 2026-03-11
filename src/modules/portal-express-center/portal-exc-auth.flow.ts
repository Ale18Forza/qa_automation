import { Page } from '@playwright/test';
import { PortalExcLoginPage } from './portal-exc-login.page';

/**
 * Orquestador funcional (no basado en clase) para ejecutar un end-to-end de Login en Express Center.
 * Útil para hooks de configuración como los Global Setups de Playwright donde no se necesita instanciar POMs enteros.
 *
 * @param {Page} page - Instancia estática de la página proveída por la Fixture.
 * @param {{ countryName: string; email: string; pass: string; station: string }} params - Parámetros descriptivos de entorno.
 * @returns {Promise<void>}
 */
export async function authPortalExc(page: Page, params: { countryName: string; email: string; pass: string; station: string }) {
    const p = new PortalExcLoginPage(page);
    await p.open();
    await p.selectCountry(params.countryName);
    await p.login(params.email, params.pass, params.station);
    await p.assertLoggedIn();
}