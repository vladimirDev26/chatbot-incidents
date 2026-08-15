import { api } from '~/services/api.service'
import type { LoginResponse } from '~/core/types/user.types'

const RESOLVER_ERROR_DEFAULTS = {
    USER_NOT_FOUND: 'El documento no está registrado en el sistema',
    INACTIVE_USER: 'El usuario se encuentra inactivo o eliminado',
}

export const mapLoginError = (err: unknown): string => {
    const message =
        err instanceof Error ? err.message : 'Error al iniciar sesión'
    if (/documento no registrado/i.test(message))
        return RESOLVER_ERROR_DEFAULTS.USER_NOT_FOUND
    if (/inactivo|eliminado/i.test(message))
        return RESOLVER_ERROR_DEFAULTS.INACTIVE_USER
    return message
}

export const authApi = {
    loginDni(documento: string): Promise<LoginResponse> {
        return api.request<LoginResponse>('/auth/login-dni', {
            method: 'POST',
            body: { documento },
        })
    },

    loginCelular(celular: string): Promise<LoginResponse> {
        return api.request<LoginResponse>('/auth/login-celular', {
            method: 'POST',
            body: { celular },
        })
    },

    login(correo: string, password: string): Promise<LoginResponse> {
        return api.request<LoginResponse>('/auth/login', {
            method: 'POST',
            body: { correo, password },
        })
    },
}