import path from 'path';
import fs from 'fs';

import { test as setup } from '@/fixtures/region.fixture';
import { ENV } from '@/config/env';
import { PortalIndividualLoginFlow } from '@/modules/portal-individual/portal-individual-login.flow';

setup('authenticate portal-individual', async ({ page, region }) => {
    const authFile = path.resolve(process.cwd(), `storage/portal-individual.${region.country}.json`);
    fs.mkdirSync(path.dirname(authFile), { recursive: true });

    const flow = new PortalIndividualLoginFlow(page);

    await flow.login({
        countryName: region.cfg.name,
        email: region.cfg.credentials.piEmail,
        pass: region.cfg.credentials.piPass,
        loginPath: region.cfg.paths.individualLoginPath,
    });

    await page.context().storageState({ path: authFile });
});