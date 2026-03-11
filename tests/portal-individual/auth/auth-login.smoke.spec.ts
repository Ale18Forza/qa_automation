import { test } from '@/fixtures/region.fixture';
import { PortalIndividualLoginPage } from '@/modules/portal-individual/portal-individual-login.page';
import { ENV } from '@/config/env';

// TC-AUTH-LOGIN-001 | SMOKE | Acceder a la pantalla de Login
// TC-AUTH-LOGIN-002 | SMOKE | Seleccionar país
// TC-AUTH-LOGIN-003 | SMOKE | Login exitoso

test.describe('AUTH-LOGIN | Flujos Completos (Smoke)', () => {
    let loginPage: PortalIndividualLoginPage;

    test.beforeEach(async ({ page, region }) => {
        // Cada test inicia en estado limpio (sin cookies ni storageState).
        loginPage = new PortalIndividualLoginPage(page);
        await loginPage.open(region.cfg.paths.individualLoginPath);
    });

    test('@smoke Mostrar pantalla de Login correctamente', async ({ region }) => {
        // TC-AUTH-LOGIN-001: El usuario considera "Pantalla de Login" a la vista que ya tiene los inputs, 
        // no al modal de selección de país.
        await loginPage.selectCountryIfPresent(region.cfg.name);
        await loginPage.assertIsOnLoginPage();
    });

    test('@smoke Permitir seleccionar el país antes de interactuar (si aplica)', async () => {
        // TC-AUTH-LOGIN-002: Este test valida específicamente la aparición del modal de país
        await loginPage.assertWelcomeScreenVisible();
    });

    test('@smoke Login exitoso con credenciales válidas y navegación a Dashboard', async ({ region }) => {
        // TC-AUTH-LOGIN-003
        await loginPage.selectCountryIfPresent(region.cfg.name);

        await loginPage.login(region.cfg.credentials.piEmail, region.cfg.credentials.piPass);

        await loginPage.assertLoggedIn();
    });
});
