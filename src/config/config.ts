import { env } from '~/config/env'
import type { BotProviderName } from '~/bot/provider/provider.types'

export const config = {
    provider: env.provider as BotProviderName,
    port: env.port,
    backend: {
        url: env.backendUrl,
        timeout: env.backendTimeout,
    },
    meta: env.meta,
    baileys: env.baileys,
    db: env.db,
} as const