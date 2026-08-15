export const COMMANDS = {
    MENU: 'menu',
    SALIR: 'salir',
} as const

export const MENU_OPTIONS = {
    CREAR_INCIDENTE: '1',
    MIS_INCIDENTES: '2',
    MI_TICKET: '3',
    SALIR: '4',
} as const

export const STORAGE_KEYS = {
    SESSION: 'bot_session',
} as const

export const REGEX = {
    DNI: /^[0-9]{8}$/,
    EMAIL: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
    PRECIO: /^[0-9]+(\.[0-9]{1,2})?$/,
} as const