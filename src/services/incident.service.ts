import { incidentsApi } from '~/integrations/backend/incidents.api'
import { BotError } from '~/core/errors/bot.error'
import type { IncidentSummary, EquipoItem } from '~/core/types/bot.types'

export const incidentService = {
    async listCategorias() {
        try {
            return await incidentsApi.listCategorias()
        } catch (err) {
            throw new BotError(
                err instanceof Error ? err.message : 'Error al cargar categorías',
                'CATEGORIAS_ERROR',
            )
        }
    },

    async listPrioridades() {
        try {
            return await incidentsApi.listPrioridades()
        } catch (err) {
            throw new BotError(
                err instanceof Error ? err.message : 'Error al cargar prioridades',
                'PRIORIDADES_ERROR',
            )
        }
    },

    async listEquipos(token: string, idUsuario: number): Promise<EquipoItem[]> {
        try {
            return await incidentsApi.listEquipos(token, idUsuario)
        } catch (err) {
            throw new BotError(
                err instanceof Error ? err.message : 'Error al cargar los equipos',
                'EQUIPOS_ERROR',
            )
        }
    },

    async uploadAdjunto(
        token: string,
        idTicket: number,
        buffer: Uint8Array,
        fileName: string,
    ) {
        try {
            return await incidentsApi.uploadAdjunto(token, idTicket, buffer, fileName)
        } catch (err) {
            throw new BotError(
                err instanceof Error ? err.message : 'Error al subir el adjunto',
                'ADJUNTO_ERROR',
            )
        }
    },

    async create(
        token: string,
        idUsuario: number,
        payload: {
            id_categoria: number
            id_prioridad: number
            id_equipo?: number
            asunto: string
            descripcion: string
        },
    ) {
        try {
            return await incidentsApi.create(token, {
                ...payload,
                id_usuario: idUsuario,
            })
        } catch (err) {
            throw new BotError(
                err instanceof Error ? err.message : 'Error al crear la incidencia',
                'CREATE_ERROR',
            )
        }
    },

    async listByUser(token: string, idUsuario: number): Promise<IncidentSummary[]> {
        try {
            return await incidentsApi.listByIdUsuario(token, idUsuario)
        } catch (err) {
            throw new BotError(
                err instanceof Error ? err.message : 'Error al consultar incidencias',
                'LIST_ERROR',
            )
        }
    },

    async darConformidad(
        token: string,
        idTicket: number,
        conformidad: 'conforme' | 'no_conforme',
        comentario?: string,
    ) {
        try {
            return await incidentsApi.conformidad(
                token,
                idTicket,
                conformidad,
                comentario,
            )
        } catch (err) {
            throw new BotError(
                err instanceof Error ? err.message : 'Error al registrar conformidad',
                'CONFORMIDAD_ERROR',
            )
        }
    },
}