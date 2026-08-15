import { COMMANDS } from '~/core/constants/bot.constants'
import { MAIN_MENU_FULL } from '~/bot/keyboards/main.keyboard'
import { sessionService } from '~/services/session.service'

type StateApi = {
    update: (props: Record<string, any>) => Promise<void>
    get: (prop: string) => any
    getMyState: <K = any>() => Record<string, K>
    clear: () => void
}

export const commandHandler = {
    async ejecutar(
        body: string,
        state: StateApi,
    ): Promise<{ handled: boolean; message?: string }> {
        const normalized = body.trim().toLowerCase()

        if (normalized.includes(COMMANDS.MENU)) {
            return { handled: true, message: MAIN_MENU_FULL }
        }

        if (normalized.includes(COMMANDS.SALIR)) {
            await sessionService.reset(state)
            return {
                handled: true,
                message: `Has cerrado sesión. ¡Hasta pronto! 👋`,
            }
        }

        return { handled: false }
    },
}