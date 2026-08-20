import { addKeyword } from '@builderbot/bot'
import { COMMANDS } from '~/core/constants/bot.constants'
import { MENU_OPTIONS } from '~/core/constants/bot.constants'
import { guardAuthenticated } from '~/bot/middlewares/authentication.middleware'
import { sessionService } from '~/services/session.service'
import { userService } from '~/services/user.service'
import { formatFullName } from '~/utils/format-message'
import { WELCOME_RETURNING_USER } from '~/flow/welcome/welcome.messages'
import {
    MAIN_MENU_TEXT,
    MENU_INVALID_OPTION,
    LOGOUT_TEXT,
} from '~/flow/main-menu/main-menu.messages'
import { dniFlow } from '~/flow/authentication/dni.flow'
import { createIncidentFlow } from '~/flow/incidents/create-incident.flow'
import { incidentStatusFlow } from '~/flow/incidents/incident-status.flow'
import { ticketFlow } from '~/flow/incidents/ticket.flow'

export const mainMenuFlow = addKeyword([COMMANDS.MENU])
    .addAnswer(
        MAIN_MENU_TEXT,
        { capture: true },
        async (ctx, { state, gotoFlow, fallBack, endFlow, flowDynamic }) => {
            const user = await guardAuthenticated(state)
            if (!user) {
                const returning = await userService.loginByCelular(ctx.from)
                if (returning) {
                    await sessionService.authenticate(state, returning, ctx.from)
                    await flowDynamic(WELCOME_RETURNING_USER(formatFullName(returning)))
                    return gotoFlow(mainMenuFlow)
                }
                return gotoFlow(dniFlow)
            }

            const option = ctx.body.trim()

            if (option === MENU_OPTIONS.CREAR_INCIDENTE) {
                return gotoFlow(createIncidentFlow)
            }

            if (option === MENU_OPTIONS.MIS_INCIDENTES) {
                return gotoFlow(incidentStatusFlow)
            }

            if (option === MENU_OPTIONS.MI_TICKET) {
                return gotoFlow(ticketFlow)
            }

            if (option === MENU_OPTIONS.SALIR) {
                await sessionService.reset(state)
                return endFlow(LOGOUT_TEXT)
            }

            return fallBack(MENU_INVALID_OPTION)
        },
    )

export default mainMenuFlow