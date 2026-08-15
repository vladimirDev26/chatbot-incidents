import { addKeyword } from '@builderbot/bot'
import { guardAuthenticated } from '~/bot/middlewares/authentication.middleware'
import { incidentService } from '~/services/incident.service'
import { messageFromError } from '~/bot/handlers/error.handler'
import { formatTicketDetail } from '~/utils/format-message'
import { mainMenuFlow } from '~/flow/main-menu/main-menu.flow'
import {
    INC_TICKET_ASK,
    INC_TICKET_NOT_FOUND,
    INC_CREATE_ERROR,
} from '~/flow/incidents/incident.messages'

const UNEXPECTED_ERROR = 'Ocurrió un error inesperado'

export const ticketFlow = addKeyword(['mi ticket'])
    .addAnswer(
        INC_TICKET_ASK,
        { capture: true },
        async (ctx, { state, flowDynamic, gotoFlow }) => {
            const user = await guardAuthenticated(state)
            if (!user) return gotoFlow(mainMenuFlow)

            const codigo = ctx.body.trim()

            if (!codigo) {
                await flowDynamic(INC_TICKET_NOT_FOUND, { continue: false })
                return gotoFlow(mainMenuFlow)
            }

            try {
                const incidents = await incidentService.listByUser(
                    user.access_token,
                    user.id_usuario,
                )
                const ticket = incidents.find(
                    (t) => t.codigo.toLowerCase() === codigo.toLowerCase(),
                )
                if (!ticket) {
                    await flowDynamic(INC_TICKET_NOT_FOUND, { continue: false })
                    return gotoFlow(mainMenuFlow)
                }
                await flowDynamic(formatTicketDetail(ticket), { continue: false })
            } catch (err) {
                await flowDynamic(
                    `${INC_CREATE_ERROR}\n${messageFromError(err) || UNEXPECTED_ERROR}`,
                    { continue: false },
                )
            }
            return gotoFlow(mainMenuFlow)
        },
    )

export default ticketFlow