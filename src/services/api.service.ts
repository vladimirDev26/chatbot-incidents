import { env } from '~/config/env'
import { BotError } from '~/core/errors/bot.error'
import { logger } from '~/utils/logger'

interface RequestOptions {
    method?: string
    body?: unknown
    token?: string
}

export class ApiClient {
    private baseUrl: string
    private timeout: number

    constructor(baseUrl: string, timeout: number) {
        this.baseUrl = baseUrl.replace(/\/$/, '')
        this.timeout = timeout
    }

    async request<T = unknown>(
        path: string,
        options: RequestOptions = {},
    ): Promise<T> {
        const { method = 'GET', body, token } = options
        const headers: Record<string, string> = {
            'Content-Type': 'application/json',
        }
        if (token) headers['Authorization'] = `Bearer ${token}`

        const controller = new AbortController()
        const timeoutId = setTimeout(() => controller.abort(), this.timeout)

        try {
            const response = await fetch(`${this.baseUrl}${path}`, {
                method,
                headers,
                body: body === undefined ? undefined : JSON.stringify(body),
                signal: controller.signal,
            })

            return await this.parseResponse(response, `${method} ${path}`)
        } catch (err) {
            await this.mapError(err)
        } finally {
            clearTimeout(timeoutId)
        }
    }

    async uploadFile<T = unknown>(
        path: string,
        options: { token?: string; form: FormData },
    ): Promise<T> {
        const { token, form } = options
        const headers: Record<string, string> = {}
        if (token) headers['Authorization'] = `Bearer ${token}`

        const controller = new AbortController()
        const timeoutId = setTimeout(() => controller.abort(), this.timeout)

        try {
            const response = await fetch(`${this.baseUrl}${path}`, {
                method: 'POST',
                headers,
                body: form,
                signal: controller.signal,
            })

            return await this.parseResponse(response, `POST ${path}`)
        } catch (err) {
            await this.mapError(err)
        } finally {
            clearTimeout(timeoutId)
        }
    }

    private async parseResponse<T>(response: Response, label: string): Promise<T> {
        if (!response.ok) {
            const errorBody = await this.parseError(response)
            logger.error(`[api] ${label} -> ${response.status}`, errorBody)
            throw new BotError(
                this.extractMessage(errorBody) ?? `Error HTTP ${response.status}`,
                'API_ERROR',
                errorBody,
            )
        }

        const contentType = response.headers.get('content-type') ?? ''
        if (contentType.includes('application/json') || response.status === 204) {
            return (await response.json()) as T
        }
        return (await response.text()) as T
    }

    private async mapError(err: unknown): Promise<never> {
        if (err instanceof BotError) throw err
        if (err instanceof Error && err.name === 'AbortError') {
            throw new BotError(`Timeout al conectar con el backend`, 'API_TIMEOUT')
        }
        throw new BotError(
            err instanceof Error ? err.message : 'Error de red con el backend',
            'API_NETWORK',
        )
    }

    private async parseError(response: Response): Promise<unknown> {
        try {
            return await response.json()
        } catch {
            return await response.text()
        }
    }

    private extractMessage(error: unknown): string | undefined {
        if (error && typeof error === 'object') {
            const msg = (error as { message?: unknown }).message
            if (Array.isArray(msg)) {
                const first = msg[0] as { message?: string }
                return first?.message
            }
            if (typeof msg === 'string') return msg
        }
        return undefined
    }
}

export const api = new ApiClient(env.backendUrl, env.backendTimeout)