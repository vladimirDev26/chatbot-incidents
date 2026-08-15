import { addKeyword } from '@builderbot/bot'
import { guardAuthenticated } from '~/bot/middlewares/authentication.middleware'
import { incidentService } from '~/services/incident.service'
import { messageFromError } from '~/bot/handlers/error.handler'
import { formatIncidentList } from '~/utils/format-message'
import { mainMenuFlow } from '~/flow/main-menu/main-menu.flow'
import { INC_EMPTY_LIST, INC_CREATE_ERROR } from '~/flow/incidents/incident.messages'

const UNEXPECTED_ERROR = 'Ocurrió un error inesperado'

export const incidentStatusFlow = addKeyword(['mis incidencias'])
    .addAction(async (ctx, { state, gotoFlow, flowDynamic }) => {
        const user = await guardAuthenticated(state)
        if (!user) return gotoFlow(mainMenuFlow)

        try {
            const incidents = await incidentService.listByUser(
                user.access_token,
                user.id_usuario,
            )
            const list = formatIncidentList(incidents, INC_EMPTY_LIST)
            await flowDynamic(list, { continue: false })
        } catch (err) {
            await flowDynamic(
                `${INC_CREATE_ERROR}\n${messageFromError(err) || UNEXPECTED_ERROR}`,
            )
        }
        return gotoFlow(mainMenuFlow)
    })

export default incidentStatusFlow