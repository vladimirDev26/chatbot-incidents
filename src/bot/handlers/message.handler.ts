import { commandHandler } from '~/bot/handlers/command.handler'

type StateApi = {
    update: (props: Record<string, any>) => Promise<void>
    get: (prop: string) => any
    getMyState: <K = any>() => Record<string, K>
    clear: () => void
}

export const messageHandler = async (
    body: string,
    state: StateApi,
): Promise<string | undefined> => {
    const res = await commandHandler.ejecutar(body, state)
    if (res.handled) return res.message
    return undefined
}