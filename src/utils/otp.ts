import { query } from '@/utils/db';

type OtpRow = { LoginToken: string };

export async function getLatestOtpByPhone(phone: string, since?: Date): Promise<string> {
    const rows = await query<OtpRow>(
        `
    SELECT TOP 1 srt.LoginToken
    FROM dbo.SenderReceiver sr
    INNER JOIN dbo.SenderReceiverLoginToken srt ON sr.ID = srt.SenderReceiverId
    WHERE sr.Phone = @phone
      AND (@since IS NULL OR srt.DateCreated >= @since)
    ORDER BY srt.DateCreated DESC
    `,
        { phone, since: since ?? null }
    );

    const token = rows[0]?.LoginToken;
    if (!token) throw new Error(`No OTP found for phone=${phone}`);
    return token;
}

export async function waitForLatestOtpByPhone(
    phone: string,
    opts?: { timeoutMs?: number; intervalMs?: number; since?: Date }
): Promise<string> {
    const timeoutMs = opts?.timeoutMs ?? 10_000;
    const intervalMs = opts?.intervalMs ?? 500;
    const since = opts?.since;

    const start = Date.now();
    let lastError: unknown;

    while (Date.now() - start < timeoutMs) {
        try {
            return await getLatestOtpByPhone(phone, since);
        } catch (e) {
            lastError = e;
            await new Promise((r) => setTimeout(r, intervalMs));
        }
    }

    throw new Error(
        `OTP not available after ${timeoutMs}ms for phone=${phone}. Last error: ${String(lastError)}`
    );
}