import path from 'path';
import fs from 'fs';

import { test as setup } from '@/fixtures/region.fixture';
import { ENV } from '@/config/env';
import { PortalExcLoginFlow } from '@/modules/portal-express-center/portal-exc-login.flow';

setup('authenticate portal-exc', async ({ page, region }) => {
    const authFile = path.resolve(process.cwd(), `storage/portal-exc.${region.country}.json`);
    fs.mkdirSync(path.dirname(authFile), { recursive: true });

    const flow = new PortalExcLoginFlow(page);

    await flow.login({
        countryName: region.cfg.name,
        email: ENV.EXC_EMAIL,
        pass: ENV.EXC_PASS,
        station: ENV.EXC_STATION,
    });

    await page.context().storageState({ path: authFile });
});