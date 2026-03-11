export type Country = 'GT' | 'HN' | 'SV';

export interface PortalPaths {
    individualLoginPath: string;
    excLoginPath: string;
}

export interface AppBaseUrls {
    courierBaseUrl: string;
}

export interface CountryConfig {
    name: string;
    paths: PortalPaths;
    urls: AppBaseUrls;
}

const COMMON_PATHS: PortalPaths = {
    individualLoginPath: '/login',
    excLoginPath: '/login-exc',
};

const COMMON_BASE_URLS: AppBaseUrls = {
    // Si courier cambia por país, mueve esto dentro de cada country
    courierBaseUrl: 'https://qa-pod.forzadeliveryexpress.com/',
};

export const countries = {
    GT: { name: 'Guatemala', paths: COMMON_PATHS, urls: COMMON_BASE_URLS },
    HN: { name: 'Honduras', paths: COMMON_PATHS, urls: COMMON_BASE_URLS },
    SV: { name: 'El Salvador', paths: COMMON_PATHS, urls: COMMON_BASE_URLS },
} as const satisfies Record<Country, CountryConfig>;