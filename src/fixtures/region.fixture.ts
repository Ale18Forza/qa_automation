import { test as base } from '@playwright/test';
import { countries, Country } from '@/config/countries.config';

type Region = { country: Country; cfg: (typeof countries)[Country] };

export const test = base.extend<{ region: Region }>({
    region: async ({ }, use, testInfo) => {
        const country = testInfo.project.name.split('-').pop()?.toUpperCase() as Country;
        if (!country || !(country in countries)) throw new Error(`Bad country in project name: ${testInfo.project.name}`);
        await use({ country, cfg: countries[country] });
    },
});

export { expect } from '@playwright/test';