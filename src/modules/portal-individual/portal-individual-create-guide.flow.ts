import { Page } from '@playwright/test';
import { PortalIndividualCreateGuidePage } from './portal-individual-create-guide.page';

/**
 * Macro "Flow" que encapsula los bloques de pasos progresivos involucrados en el
 * Wizard principal de "Creación de Guías - Servicio Estándar" del Portal Individual.
 *
 * @class PortalIndividualCreateGuideFlow
 */
export class PortalIndividualCreateGuideFlow {
    /** Instancia privada del POM correspondiente vinculada orgánicamente al flow. */
    private readonly createPage: PortalIndividualCreateGuidePage;

    /**
     * @param {Page} page - Playwright page referenciada en el E2E spec.
     */
    constructor(page: Page) {
        this.createPage = new PortalIndividualCreateGuidePage(page);
    }

    /**
     * Paso conceptual 1: Acceder al servicio base y buscar el remitente.
     * @param {string} senderName - Literal text de remitente registrado en DB.
     * @returns {Promise<void>}
     */
    async fillSenderStep(senderName: string) {
        await this.createPage.goToStandardService();
        await this.createPage.selectSender(senderName);
    }

    /**
     * Paso conceptual 2: Designar a qué estación de acopio base volcará el envío la agencia generadora.
     * @param {string} ecName - Nombre textual de la sucursal EXC.
     * @returns {Promise<void>}
     */
    async fillDestinationStep(ecName: string) {
        await this.createPage.selectDestinationExpressCenter(ecName);
    }

    /**
     * Paso conceptual 3: Rellenar la ficha legal/informativa sobre la persona destinataria receptora.
     * @param {string} phone - Teléfono final.
     * @param {string} name - Nombre completo o alias identificatorio.
     * @returns {Promise<void>}
     */
    async fillClientStep(phone: string, name: string) {
        await this.createPage.fillClientData(phone, name);
    }

    /**
     * Paso conceptual 4: Indicar configuraciones monetarias logísticas para el envío actual.
     * @param {string} paymentMethod - Forma de cobro ("Cobro contra entrega", etc).
     * @param {string} packageSize - Medida tarifaria del paquete ("Mediano", etc).
     * @returns {Promise<void>}
     */
    async fillPackageAndPaymentStep(paymentMethod: string, packageSize: string) {
        await this.createPage.selectPaymentAndPackage(paymentMethod, packageSize);
    }

    /**
     * Paso conceptual 5 (Final): Orquesta la secuencia de finalización de la guía.
     * Llama a las acciones atómicas del Page Object en el orden correcto para completar el proceso.
     * @returns {Promise<string>} El número de guía generado.
     */
    async finalizeStep(): Promise<string> {
        // 1. Hacer clic en los botones de finalizar y confirmar
        await this.createPage.clickFinalizeAndConfirm();

        // 2. Obtener el número de guía de la página
        const guideNumber = await this.createPage.getGeneratedGuideNumber();

        // 3. Manejar cualquier modal o popup que aparezca después de la creación
        await this.createPage.completePostCreationModals();

        return guideNumber;
    }
}
