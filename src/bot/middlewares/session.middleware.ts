import { sessionService } from '~/services/session.service'
import { createEmptySession } from '~/services/session.service'

type StateApi = {
    update: (props: Record<string, any>) => Promise<void>
    get: (prop: string) => any
    getMyState: <K = any>() => Record<string, K>
    clear: () => void
}

export const getSession = (state: StateApi) => sessionService.get(state)

export const ensureSession = async (state: StateApi) => {
    const session = await sessionService.get(state)
    if (!session.botState) {
        await sessionService.set(state, createEmptySession())
    }
    return session
}