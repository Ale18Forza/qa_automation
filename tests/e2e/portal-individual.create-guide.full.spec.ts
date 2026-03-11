// Importamos 'test' y 'expect' desde nuestro nuevo archivo de fixtures personalizado
import { test, expect } from '../../src/fixtures/app.fixture';
import { createGuideData } from '@/modules/portal-individual/factories/guide-creation.factory';

test.describe('E2E - Creación de Guía Completa', () => {

    // Los fixtures 'guideFlow' y 'misEnviosPage' se inyectan como parámetros
    test('debería crear una guía estándar con destino a Express Center y verificarla en "Mis Envíos"', async ({ page, guideFlow, misEnviosPage }) => {
        // 1. Generar datos de prueba dinámicos
        const data = createGuideData();

        // YA NO ES NECESARIO INSTANCIAR MANUALMENTE:
        // const guideFlow = new PortalIndividualCreateGuideFlow(page);
        // const misEnviosPage = new PortalIndividualMisEnviosPage(page);

        // 2. Ejecutar el flujo de creación
        await page.goto('/design/dashboard');

        await guideFlow.fillSenderStep(data.senderName);
        await guideFlow.fillDestinationStep(data.destinationEc);
        await guideFlow.fillClientStep(data.clientPhone, data.clientName);
        await guideFlow.fillPackageAndPaymentStep(data.paymentMethod, data.packageSize);

        const guideNumber = await guideFlow.finalizeStep();

        // 3. Aserción primaria: La guía fue creada
        expect(guideNumber).toMatch(/FD\d+/);

        // 4. Verificación secundaria: La guía aparece en el historial
        await misEnviosPage.goToMisEnvios();
        await misEnviosPage.searchGuide(guideNumber);
        await misEnviosPage.verifyGuideInList(guideNumber);
    });
});


