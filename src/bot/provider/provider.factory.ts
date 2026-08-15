import { createProvider } from '@builderbot/bot'
import { MetaProvider } from '@builderbot/provider-meta'
import { BaileysProvider } from '@builderbot/provider-baileys'
import { env } from '~/config/env'
import { config } from '~/config/config'
import { buildMetaConfig, buildBaileysConfig } from '~/bot/provider/provider.config'
import type { ProviderInstance } from '~/bot/provider/provider.types'

/**
 * Crea el adapter del provider según BOT_PROVIDER
 * Soporta: "meta" | "baileys"
 */
export const createAdapterProvider = (): ProviderInstance => {
    switch (env.provider) {
        case 'meta':
            return createProvider(MetaProvider, buildMetaConfig())
        case 'baileys':
            return createProvider(BaileysProvider, buildBaileysConfig())
        default:
            throw new Error(`Provider "${config.provider}" no soportado`)
    }
}

export const getActiveProviderName = () => env.provider