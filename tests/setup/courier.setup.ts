import path from 'path';
import fs from 'fs';

import { test as setup } from '@/fixtures/region.fixture';
import { ENV } from '@/config/env';
import { CourierLoginPage } from '@/modules/courier/courier-login.page';
import { waitForLatestOtpByPhone } from '@/utils/otp';

setup('authenticate courier', async ({ page, region }) => {
    const authFile = path.resolve(process.cwd(), `storage/courier.${region.country}.json`);
    fs.mkdirSync(path.dirname(authFile), { recursive: true });

    const courier = new CourierLoginPage(page);
    await courier.open();

    // País viene del project -> fixture region
    await courier.selectCountryIfPresent(region.country);

    const since = new Date();
    await courier.requestOtp(ENV.COURIER_PHONE);

    const otp = await waitForLatestOtpByPhone(ENV.COURIER_PHONE, {
        timeoutMs: 20_000,
        intervalMs: 700,
        since,
    });

    await courier.fillOtp(otp);
    await courier.submitOtp();
    await courier.assertLoggedIn();

    await page.context().storageState({ path: authFile });
});