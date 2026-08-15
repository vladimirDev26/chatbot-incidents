import { addKeyword, EVENTS } from '@builderbot/bot'
import { guardAuthenticated } from '~/bot/middlewares/authentication.middleware'
import { userService } from '~/services/user.service'
import { sessionService } from '~/services/session.service'
import { formatFullName } from '~/utils/format-message'
import { dniFlow } from '~/flow/authentication/dni.flow'
import { mainMenuFlow } from '~/flow/main-menu/main-menu.flow'
import {
    WELCOME_ALREADY_AUTHENTICATED,
    WELCOME_RETURNING_USER,
} from '~/flow/welcome/welcome.messages'

export const welcomeFlow = addKeyword(EVENTS.WELCOME)
    .addAction(async (ctx, { state, gotoFlow, flowDynamic }) => {
        const user = await guardAuthenticated(state)

        if (user) {
            await flowDynamic(WELCOME_ALREADY_AUTHENTICATED)
            return gotoFlow(mainMenuFlow)
        }

        const returning = await userService.loginByCelular(ctx.from)
        if (returning) {
            await sessionService.authenticate(state, returning, ctx.from)
            await flowDynamic(WELCOME_RETURNING_USER(formatFullName(returning)))
            return gotoFlow(mainMenuFlow)
        }

        return gotoFlow(dniFlow)
    })