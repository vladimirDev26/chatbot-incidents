import { MENU_OPTIONS } from '~/core/constants/bot.constants'

export const MAIN_MENU = `====== *Mis Incidencias* 📑=========`

export const SUB_MENU = `Seleccione una opción del 1️⃣ al 4️⃣:`

export const MENU_LIST = `
*${MENU_OPTIONS.CREAR_INCIDENTE}.* Registrar nueva incidencia 📝
*${MENU_OPTIONS.MIS_INCIDENTES}.* Consultar mis incidencias 🔍
*${MENU_OPTIONS.MI_TICKET}.* Entrar a mi ticket 🎫
*${MENU_OPTIONS.SALIR}.* Salir 🚪`

export const MAIN_MENU_FULL = `${MAIN_MENU}\n\n${SUB_MENU}\n${MENU_LIST}`