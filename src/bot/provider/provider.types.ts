import type { ProviderClass } from '@builderbot/bot'
import type { BaileysProvider } from '@builderbot/provider-baileys'
import type { MetaProvider } from '@builderbot/provider-meta'

export type BotProviderName = 'meta' | 'baileys'

export type ProviderInstance = MetaProvider | BaileysProvider

export type ProviderFactory = () => ProviderClass

export interface ProviderConfig {
    name: BotProviderName
    adapter: ProviderClass
}