import { createBot, createFlow } from '@builderbot/bot'
import { PostgreSQLAdapter as Database } from '@builderbot/database-postgres'
import { env } from '~/config/env'
import { createAdapterProvider } from '~/bot/provider/provider.factory'
import { welcomeFlow } from '~/flow/welcome/welcome.flow'
import { dniFlow } from '~/flow/authentication/dni.flow'
import { mainMenuFlow } from '~/flow/main-menu/main-menu.flow'
import { incidentFlow } from '~/flow/incidents/incident.flow'
import { createIncidentFlow } from '~/flow/incidents/create-incident.flow'
import {
    incidentStatusFlow,
    paginatedListFlow,
    listNavFlow,
} from '~/flow/incidents/incident-status.flow'
import { ticketFlow } from '~/flow/incidents/ticket.flow'
import { conformityFlow } from '~/flow/incidents/conformity.flow'
import type { MemoryDB, ProviderClass } from '@builderbot/bot'
import type { CoreClass } from '@builderbot/bot'

export interface BotInstance {
    bot: CoreClass
    handleCtx: ReturnType<CoreClass['handleCtx']>
    httpServer: CoreClass['httpServer']
    adapterProvider: ProviderClass
    adapterDB: MemoryDB
}

/**
 * Inicializa el bot con el provider activo (BOT_PROVIDER)
 */
export const initBot = async (): Promise<BotInstance> => {
    const adapterFlow = createFlow([
        welcomeFlow,
        dniFlow,
        mainMenuFlow,
        createIncidentFlow,
        incidentStatusFlow,
        paginatedListFlow,
        listNavFlow,
        ticketFlow,
        incidentFlow,
        conformityFlow,
    ])

    const adapterProvider = createAdapterProvider()

    const adapterDB = new Database({
        host: env.db.host,
        user: env.db.user,
        database: env.db.database,
        password: env.db.password,
        port: env.db.port,
    })

    const bot = await createBot({
        flow: adapterFlow,
        provider: adapterProvider,
        database: adapterDB,
    })

    return {
        bot,
        handleCtx: bot.handleCtx,
        httpServer: bot.httpServer,
        adapterProvider,
        adapterDB,
    }
}