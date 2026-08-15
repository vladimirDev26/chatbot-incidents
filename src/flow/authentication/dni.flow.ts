import { addKeyword } from '@builderbot/bot'
import { sessionService } from '~/services/session.service'
import { userService } from '~/services/user.service'
import { messageFromError } from '~/bot/handlers/error.handler'
import { isValidDNI } from '~/utils/validators'
import { formatFullName } from '~/utils/format-message'
import { mainMenuFlow } from '~/flow/main-menu/main-menu.flow'
import {
    DNI_ASK_MESSAGE,
    DNI_INVALID_MESSAGE,
    DNI_NOT_REGISTERED_MESSAGE,
    DNI_NOT_THIS_NUMBER_MESSAGE,
    DNI_LOGIN_ERROR_MESSAGE,
    DNI_GREETING,
} from '~/flow/authentication/dni.messages'

const normalizeNumber = (value: string): string =>
    value.replace(/\D/g, '').replace(/^51/, '')

export const dniFlow = addKeyword(['dni'])
    .addAnswer(DNI_ASK_MESSAGE, { capture: true }, async (ctx, { state, gotoFlow, fallBack, flowDynamic, endFlow }) => {
        const dni = ctx.body.trim()

        if (!isValidDNI(dni)) {
            return fallBack(DNI_INVALID_MESSAGE)
        }

        try {
            const user = await userService.loginByDni(dni)
            const registeredNumber = user.celular ?? ''
            if (
                registeredNumber &&
                normalizeNumber(registeredNumber) !== normalizeNumber(ctx.from)
            ) {
                await flowDynamic(DNI_NOT_THIS_NUMBER_MESSAGE, { continue: false })
                return endFlow()
            }
            await sessionService.authenticate(state, user, ctx.from)
            await flowDynamic(DNI_GREETING(formatFullName(user)))
            return gotoFlow(mainMenuFlow)
        } catch (err) {
            const message = messageFromError(err)
            const notRegistered = /no está registrado|no registrado/i.test(message)
            if (notRegistered) {
                await flowDynamic(DNI_NOT_REGISTERED_MESSAGE, { continue: false })
                return endFlow()
            }
            return fallBack(DNI_LOGIN_ERROR_MESSAGE)
        }
    })