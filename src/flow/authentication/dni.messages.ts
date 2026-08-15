export const DNI_ASK_MESSAGE = `Hola, *Bienvenido al Sistema de Incidencias* 👋\n\nPara continuar necesito identificar tu *DNI* si tienes acceso.\nSi aún no tienes una cuenta, comunícate con el *administrador*.\n\nEscribe tu *DNI (8 dígitos)* para identificarte:`
export const DNI_INVALID_MESSAGE = `El DNI debe tener *8 dígitos*. Inténtalo de nuevo:`
export const DNI_NOT_REGISTERED_MESSAGE = `Usted no se encuentra registrado. Comuníquese con el administrador para que le cree su usuario. Gracias!`
export const DNI_NOT_THIS_NUMBER_MESSAGE = `TU DNI *no está asignado a este número*. Comunícate con el *administrador* para resolverlo.`
export const DNI_LOGIN_ERROR_MESSAGE = `No pudimos iniciar sesión con ese DNI. Verifica e inténtalo nuevamente.`
export const DNI_GREETING = (nombre: string) =>
    `Hola *${nombre}*, bienvenido al *Sistema de Incidencias*.`