import type { SessionUser } from '~/core/types/user.types'
import type { BotState } from '~/core/enums/bot-state.enum'

export interface BotSession {
    botState: BotState
    user?: SessionUser
    waId?: string
}

export interface CatalogoItem {
    id: number
    nombre: string
}

export interface EquipoItem {
    id_equipo: number
    nombre_equipo?: string
    codigo_patrimonial?: string
    marca?: string
    modelo?: string
    serie?: string
}

export interface CreateIncidentPayload {
    id_categoria: number
    id_prioridad: number
    id_equipo?: number
    asunto: string
    descripcion: string
}

export interface IncidentSummary {
    id_ticket: number
    codigo: string
    asunto: string
    descripcion: string
    solucion?: string
    estado: string
    prioridad: string
    categoria: string
    responsable: string
    conformidad?: string | null
    fecha_creacion: string
}

export interface PendingConformity {
    id_ticket: number
    codigo: string
    asunto: string
}