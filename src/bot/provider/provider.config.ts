import type { MetaGlobalVendorArgs } from '@builderbot/provider-meta'
import { BaileysProvider } from '@builderbot/provider-baileys'
import { env } from '~/config/env'
import type { BotProviderName } from '~/bot/provider/provider.types'

type BaileysProviderArgs = ConstructorParameters<typeof BaileysProvider>[0]

export const buildMetaConfig = (): MetaGlobalVendorArgs => ({
    jwtToken: env.meta.jwtToken,
    numberId: env.meta.numberId,
    verifyToken: env.meta.verifyToken,
    version: env.meta.version,
})

export const buildBaileysConfig = (): BaileysProviderArgs => ({
    version: env.baileys.version,
})

export const getProviderConfig = (name: BotProviderName): MetaGlobalVendorArgs | BaileysProviderArgs => {
    switch (name) {
        case 'meta':
            return buildMetaConfig()
        case 'baileys':
            return buildBaileysConfig()
    }
}