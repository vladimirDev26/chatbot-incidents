const prefix = '[bot]'

export const logger = {
    info: (...args: unknown[]) => console.log(prefix, ...args),
    warn: (...args: unknown[]) => console.warn(prefix, '[warn]', ...args),
    error: (...args: unknown[]) => console.error(prefix, '[error]', ...args),
}
