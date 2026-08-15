import type { BotSession } from '~/core/types/bot.types'
import type { SessionUser } from '~/core/types/user.types'
import { BotState } from '~/core/enums/bot-state.enum'
import { STORAGE_KEYS } from '~/core/constants/bot.constants'
import { activeSessionService } from '~/services/active-session.service'

type StateApi = {
    update: (props: Record<string, any>) => Promise<void>
    get: (prop: string) => any
    getMyState: <K = any>() => Record<string, K>
    clear: () => void
}

export const createEmptySession = (): BotSession => ({
    botState: BotState.PENDING,
})

export const sessionService = {
    async get(state: StateApi): Promise<BotSession> {
        const current = state.getMyState<unknown>()
        if (current?.[STORAGE_KEYS.SESSION]) return current[STORAGE_KEYS.SESSION]
        return createEmptySession()
    },

    async set(state: StateApi, session: BotSession): Promise<void> {
        await state.update({ [STORAGE_KEYS.SESSION]: session })
    },

    async authenticate(
        state: StateApi,
        user: SessionUser,
        waId?: string,
    ): Promise<void> {
        if (waId) activeSessionService.register(waId, user)
        await this.set(state, { botState: BotState.AUTHENTICATED, user, waId })
    },

    async reset(state: StateApi): Promise<void> {
        const session = await this.get(state)
        if (session.waId) activeSessionService.unregister(session.waId)
        await this.set(state, createEmptySession())
    },

    async getUser(state: StateApi): Promise<SessionUser | undefined> {
        const session = await this.get(state)
        return session.user
    },

    isAuthenticated(session: BotSession): boolean {
        return (
            session.botState === BotState.AUTHENTICATED && !!session.user?.access_token
        )
    },
}
