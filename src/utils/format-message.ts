import type {
    BackendUsuario,
    SessionUser,
} from '~/core/types/user.types'
import type { IncidentSummary } from '~/core/types/bot.types'

export const toSessionUser = (
    accessToken: string,
    usuario: BackendUsuario,
): SessionUser => ({
    access_token: accessToken,
    id_usuario: usuario.id_usuario,
    nombres: usuario.nombres,
    apellidos: usuario.apellidos,
    documento: usuario.documento ?? '',
    correo: usuario.correo,
    rolNombre: usuario.rol?.nombre ?? '',
    areaNombre: usuario.area?.nombre ?? '',
    celular: usuario.celular,
})

export const formatFullName = (user: SessionUser) =>
    `${user.nombres} ${user.apellidos}`.trim()

const pad = (n: number) => String(n).padStart(2, '0')

export const incidentStateMark = (estado: string): string => {
    const e = estado.trim().toLowerCase()
    if (e.includes('nuevo')) return '🔵'
    if (e.includes('asign')) return '🟣'
    if (e.includes('proceso')) return '🟠'
    if (e.includes('resuelto')) return '🟢'
    if (e.includes('cerrado')) return '⚪'
    return '🔵'
}

export const formatDateTime = (value: string): string => {
    const d = new Date(value)
    if (Number.isNaN(d.getTime())) return value
    return (
        `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()} ` +
        `${pad(d.getHours())}:${pad(d.getMinutes())}`
    )
}

export const formatIncidentList = (
    items: IncidentSummary[],
    emptyMessage: string,
): string => {
    if (!items.length) return emptyMessage
    return items
        .map(
            (t, i) =>
                `${i + 1}. *Ticket:* ${t.codigo}\n` +
                `   ${incidentStateMark(t.estado)} *Estado:* ${t.estado}\n` +
                `   *Responsable:* ${t.responsable}\n` +
                `   *Asunto:* ${t.asunto}`,
        )
        .join('\n\n')
}

const formatConformidad = (value?: string | null): string => {
    if (!value) return 'Pendiente'
    const v = value.toLowerCase()
    if (v === 'conforme') return 'Aprobada ✅'
    if (v === 'no_conforme') return 'No conforme'
    return value
}

export const formatTicketDetail = (ticket: IncidentSummary): string => {
    const state = ticket.estado.trim().toLowerCase()
    const asignado =
        state.includes('asign') ||
        state.includes('proceso') ||
        state.includes('resuelto') ||
        state.includes('cerrado')
    const iniciado =
        state.includes('proceso') ||
        state.includes('resuelto') ||
        state.includes('cerrado')
    const resuelto = state.includes('resuelto') || state.includes('cerrado')
    const cerrado = state.includes('cerrado')
    const conformado = resuelto && !!ticket.conformidad

    const mark = (done: boolean) => (done ? '✅' : '⏳')

    return (
        `📋 *Historial del Ticket:* *${ticket.codigo}*\n\n` +
        `${mark(true)} *Creación:* ${formatDateTime(ticket.fecha_creacion)}\n` +
        `${mark(asignado)} *Asignación:* ${
            asignado ? ticket.responsable : 'Pendiente'
        }\n` +
        `${mark(iniciado)} *Inicio de trabajo:* ${
            iniciado ? 'En curso' : 'Pendiente'
        }\n` +
        `${mark(resuelto)} *Resolución:* ${
            resuelto ? (ticket.solucion || 'Completada') : 'Pendiente'
        }\n` +
        `${mark(conformado)} *Conformidad:* ${formatConformidad(ticket.conformidad)}\n` +
        `${mark(cerrado)} *Cierre:* ${cerrado ? 'Ticket cerrado' : 'Pendiente'}\n\n` +
        `*Estado:* ${incidentStateMark(ticket.estado)} ${ticket.estado}\n` +
        `*Categoría:* ${ticket.categoria}\n` +
        `*Prioridad:* ${ticket.prioridad}\n` +
        `*Asunto:* ${ticket.asunto}\n` +
        `*Descripción:* ${ticket.descripcion}`
    )
}