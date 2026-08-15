export class BotError extends Error {
    constructor(
        message: string,
        public readonly code: string = 'BOT_ERROR',
        public readonly detail?: unknown,
    ) {
        super(message)
        this.name = 'BotError'
    }
}
