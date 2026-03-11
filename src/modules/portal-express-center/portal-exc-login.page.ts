import { Page, expect, Locator } from '@playwright/test';
import { BasePortalLoginPage } from '../../shared/pages/base-portal-login.page';
import { IonSearchbar } from '../../shared/components/ion-searchbar.component';

/**
 * Page Object Model para la pantalla de Login del Portal de Express Center.
 * Hereda localizadores genéricos (usuario, contraseña) de `BasePortalLoginPage`
 * y añade flujos particulares como la búsqueda y selección de estación operativa.
 *
 * @class PortalExcLoginPage
 * @extends {BasePortalLoginPage}
 */
export class PortalExcLoginPage extends BasePortalLoginPage {
    /**
     * Componente encapsulado para manejar la barra de búsqueda estilo Ionic.
     * @private
     * @type {IonSearchbar}
     */
    private readonly stationSearch: IonSearchbar;

    /**
     * Crea la instancia de la página login EXC.
     * @param {Page} page - Playwright page.
     */
    constructor(page: Page) {
        super(page);
        this.stationSearch = new IonSearchbar(this.page.locator('ion-searchbar'));
    }

    // =========================
    // Locators
    // =========================

    // Station selection

    /**
     * Locator para el texto de gatillo que abre el modal de selector de estaciones.
     * @private
     * @returns {Locator}
     */
    private get stationSelectorTrigger(): Locator {
        return this.page.getByText(/selecciona tu estaci[oó]n/i);
    }

    /**
     * Generador dinámico de locator para una estación de entrega exacta en la lista de resultados.
     * @private
     * @param {string} station - Nombre literal de la agencia EXC.
     * @returns {Locator}
     */
    private stationOption(station: string): Locator {
        return this.page.getByText(this.exactTextRegex(station));
    }

    // Post-login (EXC)

    /**
     * Locator para el enlace de "Mis Envíos" (Señal de login exitoso).
     * @private
     * @returns {Locator}
     */
    private get myShipmentsMenuItem(): Locator {
        return this.page.getByText(/Mis Envíos/i).first();
    }

    /**
     * Locator para confirmar visibilidad del menú "Crear Guías".
     * @private
     * @returns {Locator}
     */
    private get createGuidesMenuItem(): Locator {
        return this.page.getByText(/Crear Guías/i).first();
    }

    // =========================
    // Navigation
    // =========================

    /**
     * Redirige el navegador explícitamente hacia la ruta del login para EXC.
     * @returns {Promise<void>}
     */
    async open() {
        await this.page.goto('/login-exc');
    }

    // =========================
    // Actions
    // =========================

    /**
     * Busca y escoge la sucursal/estación EXC del dropdown o modal asignado.
     * @param {string} station - Estacion literal a tippear en el buscador Ionic.
     * @returns {Promise<void>}
     */
    async selectStation(station: string) {
        await this.stationSelectorTrigger.click();
        await this.stationSearch.fill(station);
        await this.waitForLoadingInfoToDisappear();
        await this.stationOption(station).click();
    }

    /**
     * Encapsula los pasos para iniciar sesión validando previamente una estación.
     * @param {string} email - Correo credencial.
     * @param {string} pass - Clave de acceso.
     * @param {string} station - Estación operativa vinculada al Express Center.
     * @returns {Promise<void>}
     */
    async login(email: string, pass: string, station: string) {
        await this.waitForLoadingInfoToDisappear();
        await this.selectStation(station);
        await this.loginWithCredentials(email, pass);
    }

    // =========================
    // Assertions
    // =========================

    /**
     * Comprueba que las rutas web y componentes renderizados representen un acceso EXC válido al dashboard.
     * @returns {Promise<void>}
     */
    async assertLoggedIn() {
        await this.assertUrlMatches(/\/historico/i);
        await expect(this.myShipmentsMenuItem).toBeVisible();
        await expect(this.createGuidesMenuItem).toBeVisible();
    }
}
