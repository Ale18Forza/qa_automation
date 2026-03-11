import { test, expect } from '@playwright/test';
import { PortalIndividualCreateGuidePage } from '@/modules/portal-individual/portal-individual-create-guide.page';

test.describe('E2E - Creación de Guía (Paso 1)', () => {

    test('debería navegar a Servicio Estándar y seleccionar remitente', async ({ page }) => {
        const createPage = new PortalIndividualCreateGuidePage(page);

        // 1. Navegar al dashboard (la sesión ya está cargada por el proyecto 'portal-individual-GT')
        await page.goto('/design/dashboard');

        // 2. Ir a Servicio Estándar
        console.log('Navegando a Servicio Estándar...');
        await createPage.goToStandardService();

        // 3. Seleccionar Remitente
        // Usamos el nombre que me pasaste en el ejemplo
        const remitente = 'Pruebas Flujo Zigi';
        console.log(`Seleccionando remitente: ${remitente}`);
        await createPage.selectSender(remitente);

        // Validación simple para confirmar que funcionó este tramo
        // El botón del dropdown debería mostrar ahora el texto seleccionado
        await expect(page.locator('#step2 #buttonOpenSelect')).toContainText(remitente);
        console.log('✅ Remitente seleccionado exitosamente');
    });
});
