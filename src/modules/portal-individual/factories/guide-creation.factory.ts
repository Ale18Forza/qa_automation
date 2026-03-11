import { faker } from '@faker-js/faker';

/**
 * Interfaz que define la estructura de los datos necesarios
 * para un test de creación de guías.
 */
export interface GuideCreationData {
    testName: string;
    senderName: string;
    destinationEc: string;
    clientPhone: string;
    clientName: string;
    paymentMethod: string;
    packageSize: string;
}

/**
 * Crea un objeto de datos de prueba para la creación de una guía con valores dinámicos.
 * Acepta un objeto `overrides` para sobreescribir cualquier campo con un valor estático.
 *
 * @param {Partial<GuideCreationData>} overrides - Campos específicos para sobreescribir los valores por defecto.
 * @returns {GuideCreationData} - Objeto de datos de prueba completo.
 */
export function createGuideData(overrides: Partial<GuideCreationData> = {}): GuideCreationData {
    const defaultData: GuideCreationData = {
        testName: 'Crear guía estándar con datos dinámicos',
        senderName: 'Pruebas Flujo Zigi', // Este podría mantenerse estático si es un remitente de prueba fijo
        destinationEc: 'FD CNC CIUDAD VIEJA', // Ídem
        clientPhone: faker.string.numeric(8), // Formato de 8 dígitos numéricos aleatorios
        clientName: faker.person.fullName(),
        paymentMethod: 'Cobro contra entrega',
        packageSize: 'Mediano'
    };

    return { ...defaultData, ...overrides };
}
