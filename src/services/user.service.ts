import { authApi, mapLoginError } from '~/integrations/backend/auth.api'
import { toSessionUser } from '~/utils/format-message'
import { BotError } from '~/core/errors/bot.error'
import type { SessionUser } from '~/core/types/user.types'

export const userService = {
    async loginByCelular(celular: string): Promise<SessionUser | null> {
        try {
            const res = await authApi.loginCelular(celular)
            if (!res.access_token) {
                throw new BotError(
                    'No se pudo autenticar al usuario',
                    'LOGIN_ERROR',
                )
            }
            return toSessionUser(res.access_token, res.usuario)
        } catch {
            return null
        }
    },

    async loginByDni(documento: string): Promise<SessionUser> {
        try {
            const res = await authApi.loginDni(documento)
            if (!res.access_token) {
                throw new BotError(
                    'No se pudo autenticar al usuario',
                    'LOGIN_ERROR',
                )
            }
            return toSessionUser(res.access_token, res.usuario)
        } catch (err) {
            throw new BotError(mapLoginError(err), 'LOGIN_ERROR')
        }
    },
}