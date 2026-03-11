function req(name: string): string {
    const v = process.env[name]?.trim();
    if (!v) throw new Error(`Missing env var: ${name}`);
    return v;
}
function reqNumber(name: string, fallback?: number): number {
    const v = process.env[name]?.trim();
    if (!v) {
        if (fallback !== undefined) return fallback;
        throw new Error(`Missing env var: ${name}`);
    }
    const num = Number(v);
    if (isNaN(num)) throw new Error(`Env var ${name} must be a valid number`);
    return num;
}

function reqBool(name: string, fallback?: boolean): boolean {
    const v = process.env[name]?.trim().toLowerCase();
    if (!v) {
        if (fallback !== undefined) return fallback;
        throw new Error(`Missing env var: ${name}`);
    }
    return v === 'true' || v === '1' || v === 'yes';
}

export const ENV = {
    // Credenciales (no país)
    EXC_EMAIL: req('EXC_EMAIL'),
    EXC_PASS: req('EXC_PASS'),
    EXC_STATION: req('EXC_STATION'),

    PI_EMAIL_GT: req('PI_EMAIL_GT'),
    PI_EMAIL_HN: req('PI_EMAIL_HN'),
    PI_EMAIL_SV: req('PI_EMAIL_SV'),
    PI_PASS_GT: req('PI_PASS_GT'),
    PI_PASS_HN: req('PI_PASS_HN'),
    PI_PASS_SV: req('PI_PASS_SV'),

    COURIER_PHONE: req('COURIER_PHONE'),

    DB: {
        server: req('DB_SERVER'),
        database: req('DB_DATABASE'),
        user: req('DB_USER'),
        password: req('DB_PASSWORD'),
        port: reqNumber('DB_PORT', 1433),
        encrypt: reqBool('DB_ENCRYPT', true),
    },
} as const;