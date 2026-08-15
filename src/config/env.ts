import 'dotenv/config'
import type { BotProviderName } from '~/bot/provider/provider.types'

const parseProvider = (value: string | undefined): BotProviderName => {
    if (value === 'meta' || value === 'baileys') return value
    throw new Error(`BOT_PROVIDER inválido: "${value}". Usa "meta" o "baileys"`)
}

export const env = {
    provider: parseProvider(process.env.BOT_PROVIDER),
    port: Number(process.env.PORT ?? 3008),
    backendUrl: process.env.BACKEND_URL ?? 'http://localhost:3000/api',
    backendTimeout: Number(process.env.BACKEND_TIMEOUT ?? 15000),
    meta: {
        jwtToken: process.env.META_ACCESS_TOKEN ?? '',
        numberId: process.env.META_PHONE_NUMBER_ID ?? '',
        verifyToken: process.env.META_VERIFY_TOKEN ?? '',
        businessAccountId: process.env.META_BUSINESS_ACCOUNT_ID ?? '',
        version: process.env.META_API_VERSION ?? 'v18.0',
    },
    baileys: {
        version: parseVersion(process.env.BAILEYS_VERSION),
    },
    db: {
        host: process.env.POSTGRES_DB_HOST ?? 'localhost',
        user: process.env.POSTGRES_DB_USER ?? 'postgres',
        database: process.env.POSTGRES_DB_NAME ?? '',
        password: process.env.POSTGRES_DB_PASSWORD ?? '',
        port: Number(process.env.POSTGRES_DB_PORT ?? 5432),
    },
    conformityPoller: {
        enabled: (process.env.CONFORMITY_POLLER_ENABLED ?? 'true') === 'true',
        intervalMs: Number(process.env.CONFORMITY_POLLER_INTERVAL_MS ?? 30000),
        idleMs: Number(process.env.CONFORMITY_POLLER_IDLE_MS ?? 60000),
    },
}

function parseVersion(value: string | undefined): [number, number, number] | undefined {
    if (!value) return undefined
    const [major, minor, patch] = value.split('.').map(Number)
    return [major, minor, patch]
}