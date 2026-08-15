import { addKeyword } from '@builderbot/bot'
import { guardAuthenticated } from '~/bot/middlewares/authentication.middleware'
import { mainMenuFlow } from '~/flow/main-menu/main-menu.flow'
import { createIncidentFlow } from '~/flow/incidents/create-incident.flow'
import { incidentStatusFlow } from '~/flow/incidents/incident-status.flow'
import { INC_INVALID_OPTION } from '~/flow/incidents/incident.messages'

const INC_DISPATCH_MENU = `¿Qué deseas hacer con tus incidencias?

*1.* Registrar una incidencia
*2.* Consultar mis incidencias

Envía el número de la opción.`

export const incidentFlow = addKeyword(['incidencia'])
    .addAnswer(
        INC_DISPATCH_MENU,
        { capture: true },
        async (ctx, { state, gotoFlow, fallBack }) => {
            const user = await guardAuthenticated(state)
            if (!user) return gotoFlow(mainMenuFlow)

            const option = ctx.body.trim()

            if (option === '1') {
                return gotoFlow(createIncidentFlow)
            }

            if (option === '2') {
                return gotoFlow(incidentStatusFlow)
            }

            return fallBack(INC_INVALID_OPTION)
        },
    )

export default incidentFlow