import { addKeyword } from '@builderbot/bot'
import { guardAuthenticated } from '~/bot/middlewares/authentication.middleware'
import { incidentService } from '~/services/incident.service'
import { messageFromError } from '~/bot/handlers/error.handler'
import { mainMenuFlow } from '~/flow/main-menu/main-menu.flow'
import {
    INC_CONFORMITY_INVALID,
    INC_CONFORMITY_NONE,
    INC_CONFORMITY_SUCCESS,
    INC_CREATE_ERROR,
} from '~/flow/incidents/incident.messages'
import type { PendingConformity } from '~/core/types/bot.types'

const UNEXPECTED_ERROR = 'Ocurrió un error inesperado'

export const conformityKeyword = 'conformidad'

export const conformityFlow = addKeyword([conformityKeyword]).addAnswer(
    '',
    { capture: true },
    async (ctx, { state, flowDynamic, fallBack, gotoFlow }) => {
        const user = await guardAuthenticated(state)
        if (!user) return gotoFlow(mainMenuFlow)

        const pending = (await state.get('pendingConformidad')) as
            | PendingConformity
            | undefined
        if (!pending) {
            await flowDynamic(INC_CONFORMITY_NONE, { continue: false })
            return gotoFlow(mainMenuFlow)
        }

        const option = ctx.body.trim()
        if (option !== '1' && option !== '2') {
            return fallBack(INC_CONFORMITY_INVALID)
        }

        const conforme = option === '1'

        try {
            await incidentService.darConformidad(
                user.access_token,
                pending.id_ticket,
                conforme ? 'conforme' : 'no_conforme',
            )
            await state.update({ pendingConformidad: undefined })
            await flowDynamic(
                INC_CONFORMITY_SUCCESS(pending.codigo, conforme),
                { continue: false },
            )
        } catch (err) {
            await flowDynamic(
                `${INC_CREATE_ERROR}\n${messageFromError(err) || UNEXPECTED_ERROR}`,
                { continue: false },
            )
        }

        return gotoFlow(mainMenuFlow)
    },
)

export default conformityFlow