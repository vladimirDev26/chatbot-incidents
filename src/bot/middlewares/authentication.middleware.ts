import { sessionService } from '~/services/session.service'
import type { SessionUser } from '~/core/types/user.types'

type StateApi = {
    update: (props: Record<string, any>) => Promise<void>
    get: (prop: string) => any
    getMyState: <K = any>() => Record<string, K>
    clear: () => void
}

export const isAuthenticated = async (state: StateApi): Promise<boolean> => {
    const session = await sessionService.get(state)
    return sessionService.isAuthenticated(session)
}

export const guardAuthenticated = async (
    state: StateApi,
): Promise<SessionUser | undefined> => {
    const user = await sessionService.getUser(state)
    return user?.access_token ? user : undefined
}