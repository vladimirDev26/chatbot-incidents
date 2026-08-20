import { api } from '~/services/api.service'
import type { CatalogoItem, EquipoItem } from '~/core/types/bot.types'
import type { IncidentSummary } from '~/core/types/bot.types'

interface Paginated<T> {
    items: T[]
    total: number
    page: number
    totalPages: number
}

interface TicketRaw {
    id_ticket: number
    codigo: string
    asunto: string
    descripcion: string
    solucion?: string
    fecha_creacion: string
    estado?: { nombre: string } | null
    prioridad?: { nombre: string } | null
    categoria?: { nombre: string } | null
    responsable?: { nombres?: string; apellidos?: string } | null
    conformidad?: string | null
    [key: string]: unknown
}

interface CategoriaRaw {
    id_categoria: number
    nombre: string
    [key: string]: unknown
}

interface PrioridadRaw {
    id_prioridad: number
    nombre: string
    [key: string]: unknown
}

export const toIncidentSummary = (raw: TicketRaw): IncidentSummary => ({
    id_ticket: raw.id_ticket,
    codigo: raw.codigo,
    asunto: raw.asunto,
    descripcion: raw.descripcion,
    solucion: raw.solucion,
    estado: raw.estado?.nombre ?? '',
    prioridad: raw.prioridad?.nombre ?? '',
    categoria: raw.categoria?.nombre ?? '',
    responsable: formatResponsable(raw.responsable),
    conformidad: raw.conformidad ?? null,
    fecha_creacion: raw.fecha_creacion,
})

export const formatResponsable = (
    responsable?: { nombres?: string; apellidos?: string } | null,
): string => {
    if (!responsable) return 'Sin asignar'
    const nombre = `${responsable.nombres ?? ''} ${responsable.apellidos ?? ''}`
        .replace(/\s+/g, ' ')
        .trim()
    return nombre || 'Sin asignar'
}

const normalizeCategoryName = (name: string): string => {
    const clean = name.trim()
    return clean.toLowerCase() === 'red' ? 'Redes' : clean
}

export const incidentsApi = {
    async listCategorias(): Promise<CatalogoItem[]> {
        const res = await api.request<Paginated<CategoriaRaw>>(
            '/categorias?pageSize=100',
        )
        return (res.items ?? []).map((item) => ({
            id: item.id_categoria,
            nombre: normalizeCategoryName(item.nombre),
        }))
    },

    async listPrioridades(): Promise<CatalogoItem[]> {
        const res = await api.request<PrioridadRaw[]>('/prioridades')
        return (res ?? []).map((item) => ({
            id: item.id_prioridad,
            nombre: item.nombre,
        }))
    },

    async listEstados(): Promise<CatalogoItem[]> {
        return api.request<CatalogoItem[]>('/estados')
    },

    async listEquipos(token: string, idUsuario: number): Promise<EquipoItem[]> {
        const res = await api.request<Paginated<EquipoItem>>(
            `/equipos?id_usuario=${idUsuario}&pageSize=100`,
            { token },
        )
        return res.items ?? []
    },

    async uploadAdjunto(
        token: string,
        idTicket: number,
        buffer: Uint8Array,
        fileName: string,
    ): Promise<unknown> {
        const form = new FormData()
        form.append('id_ticket', String(idTicket))
        form.append('file', new Blob([buffer]), fileName)
        return api.uploadFile<unknown>('/adjuntos', { token, form })
    },

    async create(
        token: string,
        payload: {
            id_usuario: number
            id_categoria: number
            id_prioridad: number
            id_equipo?: number
            asunto: string
            descripcion: string
        },
    ): Promise<TicketRaw> {
        return api.request<TicketRaw>('/tickets', {
            method: 'POST',
            token,
            body: payload,
        })
    },

    async listByIdUsuario(
        token: string,
        idUsuario: number,
    ): Promise<IncidentSummary[]> {
        const res = await api.request<Paginated<TicketRaw>>(
            `/tickets?id_usuario=${idUsuario}&pageSize=100`,
            { token },
        )
        const seen = new Set<number>()
        return (res.items ?? [])
            .filter((item) => {
                if (seen.has(item.id_ticket)) return false
                seen.add(item.id_ticket)
                return true
            })
            .map(toIncidentSummary)
    },

    async conformidad(
        token: string,
        idTicket: number,
        conformidadValue: 'conforme' | 'no_conforme',
        comentario?: string,
    ): Promise<TicketRaw> {
        return api.request<TicketRaw>(`/tickets/${idTicket}/conformidad`, {
            method: 'PATCH',
            token,
            body: {
                conformidad: conformidadValue,
                comentario_conformidad: comentario,
            },
        })
    },
}