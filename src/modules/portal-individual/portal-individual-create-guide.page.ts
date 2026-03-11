import { Page, Locator, expect } from '@playwright/test';
import { BasePortalPage } from '../../shared/pages/base-portal.page';
import { SearchableSelect } from '../../shared/components/searchable-select.component';

/**
 * Page Object Model principal para el flujo de "Creación de Guías" en el Portal Individual.
 * Contiene selectores y acciones para transitar el Wizard de creación, desde la selección de
 * origen/destino, hasta las preferencias de cobro, empaque, y confirmación final de impresión de guía.
 *
 * @class PortalIndividualCreateGuidePage
 * @extends {BasePortalPage}
 */
export class PortalIndividualCreateGuidePage extends BasePortalPage {
    /** Componente encapsulado para buscar y seleccionar remitentes. */
    readonly senderSelect: SearchableSelect;
    /** Componente encapsulado para buscar agencias de Express Center de destino. */
    readonly destinationEcSelect: SearchableSelect;

    /** Locator para el botón/card del "Servicio Estándar" (Standard Shipping). */
    readonly standardServiceBtn: Locator;
    /** Botón disparador para abrir el modal del listado de remitentes. */
    readonly senderDropdownBtn: Locator;
    /** Botón disparador para abrir el selector de destinos Express Center. */
    readonly destinationEcDropdownBtn: Locator;
    /** Radio button para indicar que el destino es una agencia Forza / Express Center. */
    readonly expressCenterRadio: Locator;
    /** Input para el número telefónico celular o código del cliente receptor. */
    readonly clientPhoneInput: Locator;
    /** Input para el nombre textual del cliente receptor. */
    readonly clientNameInput: Locator;
    /** Selector de modo de pago (Cobro contra entrega). */
    readonly contraEntregaRadio: Locator;
    /** Radio button de clasificación volumétrica para paquete "Mediano". */
    readonly packageSizeMedianoRadio: Locator;
    /** Botón para insertar la descripción del primer paquete al listado. */
    readonly addPackageBtn: Locator;
    /** Botón maestro azul para mandar a crear de facto la guía. */
    readonly finalizeBtn: Locator;
    /** Botón de la alerta nativa "Seguro que desea finalizar?". */
    readonly confirmSiBtn: Locator;
    /** Botón final para saltar ventana de pago opcional o finalizar impresiones. */
    readonly finalFinalizarBtn: Locator;
    /** Botón opcional post-creación de "Lo llevaré a una tienda". */
    readonly loLlevareTiendaBtn: Locator;
    /** Locator para leer el número recién creado estampado en el banner verde de "Guía Creada". */
    readonly guideNumberLabel: Locator;
    /** Selector del contenedor DOM del pop-up modal que esté activo en pantalla. */
    readonly activeModal: Locator;

    /**
     * @param {Page} page - Instancia inyectada de Playwright Page.
     */
    constructor(page: Page) {
        super(page);

        this.standardServiceBtn = page.getByTitle('Servicio Estándar');
        this.activeModal = page.locator('.modal.show');

        this.senderDropdownBtn = page.locator('#step2 #buttonOpenSelect');
        this.senderSelect = new SearchableSelect(this.senderDropdownBtn, this.activeModal);

        this.expressCenterRadio = page.locator('#radioTypeDestiny1');
        this.destinationEcDropdownBtn = page.locator('#step3 #buttonOpenSelect');
        this.destinationEcSelect = new SearchableSelect(this.destinationEcDropdownBtn, this.activeModal);

        this.clientPhoneInput = page.getByTitle('Teléfono/Código:').getByPlaceholder('Ingrese un teléfono o un código');
        this.clientNameInput = page.getByTitle('Cliente:').getByPlaceholder('Ingrese el nombre del cliente');

        this.contraEntregaRadio = page.getByLabel('Cobro contra entrega');
        this.packageSizeMedianoRadio = page.getByLabel('Mediano');
        this.addPackageBtn = page.locator('#step17');

        this.finalizeBtn = page.locator('#step27');
        this.confirmSiBtn = page.getByRole('button', { name: 'Si' });

        this.finalFinalizarBtn = page.getByText('Finalizar', { exact: true });
        this.loLlevareTiendaBtn = page.getByText('Lo llevaré a una tienda');
        this.guideNumberLabel = page.locator('strong').filter({ hasText: /FD\d+/ }).first();
    }

    /**
     * Paso 1: Ingresa en el flujo "Servicio Estándar".
     * Maneja bloqueadores de spinner de UI internamente.
     * @returns {Promise<void>}
     */
    async goToStandardService() {
        await this.waitForLoaders();
        await this.standardServiceBtn.click();
        await this.waitForLoaders();
    }

    /**
     * Abre el modal de Remitentes y busca el estipulado enviando pulsaciones.
     * @param {string} senderName - Razón social o nombre natural exacto pre-validado del remitente.
     * @returns {Promise<void>}
     */
    async selectSender(senderName: string) {
        await this.waitForLoaders();
        await expect(this.senderDropdownBtn).not.toHaveText(/Cargando/i);
        await this.senderSelect.select(senderName);
    }

    /**
     * Configura logísticamente destino EC abriendo modal, tecleando agencia y asertando match exacto.
     * Incluye fallback para cuando el modal falla en abrirse a la primera.
     * @param {string} ecName - Nombre exacto en lista de la Sucursal para Pick-up point (ej. EXC Plaza Centro).
     * @returns {Promise<void>}
     */
    async selectDestinationExpressCenter(ecName: string) {
        await this.expressCenterRadio.check();
        await this.waitForLoaders();

        try {
            await this.destinationEcSelect.searchAndSelect(ecName);
        } catch (e) {
            if (await this.destinationEcDropdownBtn.isVisible()) {
                await this.destinationEcSelect.select(ecName);
            } else {
                throw e;
            }
        }
    }

    /**
     * Rellena las cajas de texto de datos personales para un nuevo cliente destinatario final.
     * @param {string} phone - Teléfono de contacto de longitud válida.
     * @param {string} name - String simple para referencia a la persona que recibe.
     * @returns {Promise<void>}
     */
    async fillClientData(phone: string, name: string) {
        await this.clientPhoneInput.fill(phone);
        await this.clientNameInput.fill(name);
    }

    /**
     * Selección por radio buttons de las preferencias lógicas del paquete único a despachar.
     * @param {string} paymentMethod - Forma de pago textual ("Cobro contra entrega", "Crédito").
     * @param {string} packageSize - Textual estandarizado para tamaño ("Pequeño", "Mediano").
     * @returns {Promise<void>}
     */
    async selectPaymentAndPackage(paymentMethod: string, packageSize: string) {
        await this.page.locator('label').filter({ hasText: paymentMethod }).click();

        const sizeInput = this.page.locator(`input#package${packageSize}`);
        await sizeInput.check({ force: true });
        await expect(sizeInput).toBeChecked();

        await this.waitForLoaders();
        await this.addPackageBtn.click();

        const closeBtn = this.page.locator('#packageInformationModal .close, .modal.show .btn-close, .modal.show .close').first();
        try {
            await expect(closeBtn).toBeVisible();
            await closeBtn.click();
            await expect(closeBtn).toBeHidden();
        } catch (e) {
        }
        await this.waitForLoaders();
    }

    /**
     * Hace clic en el botón principal para crear la guía y confirma la alerta subsecuente.
     * @returns {Promise<void>}
     */
    async clickFinalizeAndConfirm() {
        await expect(this.finalizeBtn).toBeEnabled();
        await this.finalizeBtn.click();
        await expect(this.confirmSiBtn).toBeVisible();
        await this.confirmSiBtn.click();
    }

    /**
     * Espera a que la guía se genere y extrae el número de guía del banner de éxito.
     * @returns {Promise<string>} El número de guía limpio (ej. "FD12345").
     */
    async getGeneratedGuideNumber(): Promise<string> {
        await this.waitForLoaders();
        await expect(this.guideNumberLabel).toBeVisible();
        const guide = await this.guideNumberLabel.innerText();
        return guide.trim().match(/FD\d+/)?.[0] || guide.trim();
    }

    /**
     * Maneja los modales que pueden aparecer después de la creación de la guía.
     * Cierra la ventana de "Finalizar" y la de "Lo llevaré a una tienda" si aparecen.
     * @returns {Promise<void>}
     */
    async completePostCreationModals() {
        const btnFinalizarSuccess = this.page.getByText('Finalizar', { exact: true });
        if (await btnFinalizarSuccess.isVisible()) {
            await btnFinalizarSuccess.click({ force: true });
        }
        await this.waitForLoaders();

        const btnTienda = this.page.getByText('Lo llevaré a una tienda');
        if (await btnTienda.isVisible()) {
            await btnTienda.click({ force: true });
        }
        await this.waitForLoaders();
    }

}
