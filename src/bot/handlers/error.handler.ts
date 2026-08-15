import { BotError } from '~/core/errors/bot.error'

export const messageFromError = (err: unknown): string => {
    if (err instanceof BotError) return err.message
    if (err instanceof Error) return err.message
    return 'Ocurrió un error inesperado'
}