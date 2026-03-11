import * as sql from 'mssql';
import { ENV } from '@/config/env';

let pool: sql.ConnectionPool | null = null;

export async function getPool(): Promise<sql.ConnectionPool> {
    if (pool) return pool;

    pool = await sql.connect({
        server: ENV.DB.server,
        database: ENV.DB.database,
        user: ENV.DB.user,
        password: ENV.DB.password,
        port: ENV.DB.port,
        options: {
            encrypt: ENV.DB.encrypt,
            trustServerCertificate: true,
        },
    });

    return pool;
}

export async function query<T = any>(q: string, params?: Record<string, any>): Promise<T[]> {
    const p = await getPool();
    const r = p.request();

    if (params) {
        for (const [k, v] of Object.entries(params)) r.input(k, v);
    }

    const result = await r.query<T>(q);
    return result.recordset ?? [];
}

export async function closePool(): Promise<void> {
    if (!pool) return;
    await pool.close();
    pool = null;
}