import { MENU_OPTIONS } from '~/core/constants/bot.constants'

export const MAIN_MENU_TEXT = `====== *Mis Incidencias* 📑=========

Seleccione una opción del 1️⃣ al 4️⃣:

*${MENU_OPTIONS.CREAR_INCIDENTE}.* Registrar nueva incidencia 📝
*${MENU_OPTIONS.MIS_INCIDENTES}.* Consultar mis incidencias 🔍
*${MENU_OPTIONS.MI_TICKET}.* Entrar a mi ticket 🎫
*${MENU_OPTIONS.SALIR}.* Salir 🚪`

export const MENU_INVALID_OPTION = `Opción no válida. Responde con un número del 1 al 4.`

export const LOGOUT_TEXT = `Sesión cerrada. ¡Hasta pronto! 👋`