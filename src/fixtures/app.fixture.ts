// Importamos el objeto 'test' base que ya contiene nuestro fixture de 'region'
import { test as base } from './region.fixture';

// Importamos los Page Objects y Flows que queremos convertir en fixtures
import { PortalIndividualCreateGuideFlow } from '../modules/portal-individual/portal-individual-create-guide.flow';
import { PortalIndividualMisEnviosPage } from '../modules/portal-individual/portal-individual-mis-envios.page';

// Definimos los tipos de nuestros nuevos fixtures
type AppFixtures = {
    guideFlow: PortalIndividualCreateGuideFlow;
    misEnviosPage: PortalIndividualMisEnviosPage;
};

/**
 * Extendemos el 'test' base de Playwright con nuestros fixtures de aplicación personalizados.
 * Cada fixture se encarga de inicializar una instancia de un Page Object o Flow.
 * Playwright inyectará estas instancias directamente en los tests que las soliciten.
 */
export const test = base.extend<AppFixtures>({
    guideFlow: async ({ page }, use) => {
        // La lógica de inicialización se define aquí, una sola vez.
        await use(new PortalIndividualCreateGuideFlow(page));
    },
    misEnviosPage: async ({ page }, use) => {
        // La instancia se crea y se pasa al test a través de la función 'use'.
        await use(new PortalIndividualMisEnviosPage(page));
    },
});

// Re-exportamos 'expect' para que los tests solo necesiten importar desde este archivo.
export { expect } from '@playwright/test';
