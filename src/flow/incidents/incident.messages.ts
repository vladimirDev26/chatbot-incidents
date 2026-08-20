export const INC_INVALID_OPTION = `Opción no válida. Responde con un número válido.`

export const INC_EMPTY_LIST = `No tienes incidencias registradas.`

export const INC_CREATE_SUBJECT_ASK = `Escribe el *asunto* de tu incidencia (título breve del problema):`
export const INC_CREATE_SUBJECT_INVALID = `El asunto es muy corto (mínimo 5 caracteres). Inténtalo de nuevo:`
export const INC_CREATE_CATEGORY_ASK = (options: string) =>
    `Selecciona la *categoría* de tu incidencia (Digite un número del 1 al 7):\n\n${options}`
export const INC_CREATE_CATEGORY_INVALID = `Categoría inválida. Responda un *número* del *1* al *7*:`
export const INC_CREATE_PRIORITY_ASK = (options: string) =>
    `Selecciona la *prioridad*, digite un número del 1 al 4:\n\n${options}\n\n_Soporte puede ajustar la prioridad según el impacto._`
export const INC_CREATE_PRIORITY_INVALID = `Prioridad inválida. Responda un *número* del *1* al *4*:`
export const INC_CREATE_EQUIPMENT_ASK = (options: string) =>
    `Selecciona el *equipo* relacionado (envía el número o *0* si no aplica):\n\n${options}`
export const INC_CREATE_EQUIPMENT_INVALID = `Equipo inválido. Responda un número del equipo (o *0* si no aplica):`
export const INC_CREATE_EQUIPMENT_EMPTY = `No tienes equipos registrados. Envía cualquier mensaje para continuar sin equipo o escribe *0*.`
export const INC_CREATE_DESCRIPTION_ASK = `Describe el *detalle* del problema (descripción en 1 a 3 líneas):`
export const INC_CREATE_DESCRIPTION_INVALID = `La descripción es muy corta. Inténtalo de nuevo:`
export const INC_CREATE_PHOTO_ASK = `Adjunta una *foto* del problema (o escribe *0* para continuar sin foto):`
export const INC_CREATE_PHOTO_INVALID = `No se reconoció la imagen. Envía una foto o escribe *0*:`
export const INC_CREATE_PHOTO_SUCCESS = `✅ Foto subida correctamente.`
export const INC_CREATE_PHOTO_UPLOAD_ERROR = `❌ Error al subir la foto. Envía la foto nuevamente o escribe *0* para continuar sin foto:`
export const INC_CREATE_SUMMARY = (data: {
    asunto: string
    categoria: string
    prioridad: string
    equipo: string
    descripcion: string
    foto: string
}) =>
    `📋 *Resumen de tu incidencia*\n\n` +
    `*Asunto:* ${data.asunto}\n` +
    `*Categoría:* ${data.categoria}\n` +
    `*Prioridad:* ${data.prioridad}\n` +
    `*Equipo relacionado:* ${data.equipo}\n` +
    `*Descripción:* ${data.descripcion}\n` +
    `*Foto:* ${data.foto}\n`
export const INC_CREATE_CONFIRM_ASK = `¿Está correcta la incidencia?\n\n*1.* Sí\n*2.* No\n*3.* Cancelar`
export const INC_CREATE_CONFIRM_INVALID = `Opción inválida. Responde *1* (Sí), *2* (No) o *3* (Cancelar):`
export const INC_CREATE_CANCELED = `Incidencia cancelada. Puedes volver a intentarlo cuando quieras.`
export const INC_CREATE_SUCCESS = (
    codigo: string,
    estado: string,
    responsable: string,
) =>
    `✅ *Incidencia Registrada Correctamente*\n\n` +
    `Se generó el Ticket: *${codigo}*\n` +
    `Estado: *${estado}*\n` +
    `Responsable: *${responsable}*`
export const INC_CREATE_TEAM_MESSAGE = `👨‍💻 Nuestro *Equipo de TI* revisará tu solicitud.`
export const INC_CREATE_ERROR = `Ocurrió un error al registrar tu incidencia. Inténtalo más tarde.`

export const INC_TICKET_ASK = `Ingresa el *número de ticket* para ver su historial completo (ej: *TCK-00001*):`
export const INC_TICKET_NOT_FOUND = `No se encontró un ticket con ese número en tu cuenta. Verifica el número e inténtalo de nuevo.`

export const INC_STATUS_SUBMENU_ASK = `¿Qué *incidencias* deseas consultar?

Seleccione una *opción* del *1* al *5*

*1.* Pendientes
*2.* Resueltos
*3.* Cerrados
*4.* Todas
*5.* Volver`

export const INC_STATUS_SUBMENU_INVALID = `Opción inválida. Responde un número del *1* al *5*:`
export const INC_STATUS_LIST_TITLE = (filter: string, total: number, page: number) =>
    `📋 *Incidencias ${filter}* — Total: ${total} — Página ${page}\n\n`
export const INC_STATUS_EMPTY = (filter: string) =>
    filter === 'todas'
        ? `No tienes ticket creados actualmente.`
        : `No tienes incidencias ${filter}.`
export const INC_STATUS_LIST_FOOTER = `\n\n*Escribe "Siguiente"* para ver más tickets.\n\n*Escribe "Atrás"* para regresar.\n\n*Escribe "Menú"* para volver.`
export const INC_STATUS_NO_MORE = `Ya no hay más tickets que mostrar.`
export const INC_STATUS_NAV_INVALID = `Escribe *Siguiente* para ver más, *Atrás* para regresar o *Menú* para volver.`

export const INC_CONFORMITY_ASK = (ticket: string, asunto: string, estado: string) =>
    `El ticket: *${ticket}*\n` +
    `Asunto: *${asunto}*\n` +
    `Estado: *${estado}*\n\n` +
    `¿Estás *conforme* con el trabajo que se realizó?\n\n` +
    `*1.* Conforme\n*2.* No conforme`

export const INC_CONFORMITY_INVALID = `Opción inválida. Responde *1* (Conforme) o *2* (No conforme):`

export const INC_CONFORMITY_NONE = `No tienes incidencias con conformidad pendiente.`

export const INC_CONFORMITY_SUCCESS = (ticket: string, conforme: boolean) =>
    conforme
        ? `✅ Gracias, registraste la *conformidad* del ticket *${ticket}* como *Conforme*.`
        : `Registramos que el ticket *${ticket}* queda *No Conforme* y volverá a *En proceso* para revisarse.`