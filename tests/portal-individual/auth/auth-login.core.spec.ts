import { test } from '@/fixtures/region.fixture';
import { PortalIndividualLoginPage } from '@/modules/portal-individual/portal-individual-login.page';

// TC-AUTH-LOGIN-004 | CORE | Validar campos obligatorios Login
// TC-AUTH-LOGIN-005 | CORE | Validar formato correo inválido
// TC-AUTH-LOGIN-006 | CORE | Usuario o contraseña incorrecta
// TC-AUTH-LOGIN-007 | CORE | Navegación a Crear Cuenta
// TC-AUTH-LOGIN-008 | CORE | Navegación a Recuperar contraseña

test.describe('AUTH-LOGIN | Validaciones de Formulario y Rutas (Core)', () => {
    let loginPage: PortalIndividualLoginPage;

    test.beforeEach(async ({ page, region }) => {
        // Cada test navega a la página independientemente.
        loginPage = new PortalIndividualLoginPage(page);
        await loginPage.open(region.cfg.paths.individualLoginPath);
        // El país se selecciona basándose en la configuración inyectada por el fixture
        await loginPage.selectCountryIfPresent(region.cfg.name);
    });

    test('@core Validar intento de Login con campos vacíos bloquea sumisión', async () => {
        // TC-AUTH-LOGIN-004: Intentar hacer clic en el submit sin datos.
        // Cuando se manda el formulario vacio no se habilita el boton Iniciar sesion
        await loginPage.assertSubmitButtonIsDisabled();
        await loginPage.assertIsOnLoginPage();
    });

    test('@core Rechazar correos con formato inválido', async () => {
        // TC-AUTH-LOGIN-005
        await loginPage.fillUsername('correo_sin_arroba');
        await loginPage.fillPassword('Password123!');

        await loginPage.assertSubmitButtonIsDisabled();
        await loginPage.assertRequiredFieldError('El campo correo electrónico es inválido.');
        await loginPage.assertIsOnLoginPage();
    });

    test('@core Rechazar credenciales incorrectas desde el servidor', async () => {
        // TC-AUTH-LOGIN-006: Flujo donde pasamos las reglas front-end pero el back-end rechaza (401)
        await loginPage.login('test@yopmail.com', 'ClaveIncorrecta00$');

        await loginPage.assertGlobalError(/invalida/i);
        await loginPage.assertIsOnLoginPage();
    });

    test('@core Navegar hacia el formulario de crear cuenta desde la pantalla principal', async ({ page }) => {
        // TC-AUTH-LOGIN-007
        await loginPage.clickCreateAccount();
        // Validar que la URL cambió
        await page.waitForURL(/\/crear-cuenta/i);
    });

    test('@core Navegar hacia el formulario de recuperar contraseña', async ({ page }) => {
        // TC-AUTH-LOGIN-008
        await loginPage.clickRecoverPassword();
        // Validar que la URL cambió
        await page.waitForURL(/\/forgotpassword/i);
    });
});
