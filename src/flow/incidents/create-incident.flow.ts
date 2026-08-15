import { addKeyword } from '@builderbot/bot'
import { guardAuthenticated } from '~/bot/middlewares/authentication.middleware'
import { incidentService } from '~/services/incident.service'
import { messageFromError } from '~/bot/handlers/error.handler'
import { mainMenuFlow } from '~/flow/main-menu/main-menu.flow'
import {
    INC_CREATE_SUBJECT_ASK,
    INC_CREATE_SUBJECT_INVALID,
    INC_CREATE_CATEGORY_ASK,
    INC_CREATE_CATEGORY_INVALID,
    INC_CREATE_PRIORITY_ASK,
    INC_CREATE_PRIORITY_INVALID,
    INC_CREATE_EQUIPMENT_ASK,
    INC_CREATE_EQUIPMENT_INVALID,
    INC_CREATE_EQUIPMENT_EMPTY,
    INC_CREATE_DESCRIPTION_ASK,
    INC_CREATE_DESCRIPTION_INVALID,
    INC_CREATE_PHOTO_ASK,
    INC_CREATE_PHOTO_INVALID,
    INC_CREATE_PHOTO_SUCCESS,
    INC_CREATE_PHOTO_UPLOAD_ERROR,
    INC_CREATE_SUMMARY,
    INC_CREATE_CONFIRM_ASK,
    INC_CREATE_CONFIRM_INVALID,
    INC_CREATE_CANCELED,
    INC_CREATE_SUCCESS,
    INC_CREATE_TEAM_MESSAGE,
    INC_CREATE_ERROR,
} from '~/flow/incidents/incident.messages'
import type { CatalogoItem, EquipoItem } from '~/core/types/bot.types'
import { formatResponsable } from '~/integrations/backend/incidents.api'

const UNEXPECTED_ERROR = 'Ocurrió un error inesperado'

const formatCatalog = (items: CatalogoItem[]) =>
    items.map((item, i) => `${i + 1}. ${item.nombre}`).join('\n')

const formatEquipment = (items: EquipoItem[]) =>
    items
        .map(
            (item, i) =>
                `${i + 1}. ${item.nombre_equipo || item.codigo_patrimonial || 'Equipo'}`,
        )
        .join('\n')

const resolveSelected = (
    input: string,
    items: { id: number; nombre: string }[],
): { id: number; nombre: string } | undefined => {
    const idx = Number(input.trim())
    return items[idx - 1]
}

const resolveEquipment = (
    input: string,
    items: EquipoItem[],
): EquipoItem | undefined => {
    const idx = Number(input.trim())
    return items[idx - 1]
}

const formatEquipmentName = (equipo?: EquipoItem): string =>
    equipo
        ? equipo.nombre_equipo || equipo.codigo_patrimonial || 'Equipo'
        : 'No aplica'

export const createIncidentFlow = addKeyword(['registrar incidencia'])
    .addAnswer(
        INC_CREATE_SUBJECT_ASK,
        { capture: true },
        async (ctx, { state, gotoFlow, fallBack }) => {
            const user = await guardAuthenticated(state)
            if (!user) return gotoFlow(mainMenuFlow)

            const asunto = ctx.body.trim()
            if (asunto.length < 5) {
                return fallBack(INC_CREATE_SUBJECT_INVALID)
            }
            await state.update({ asunto })
        },
    )
    .addAction(async (ctx, { state, gotoFlow, flowDynamic }) => {
        const user = await guardAuthenticated(state)
        if (!user) return gotoFlow(mainMenuFlow)

        try {
            const categorias = await incidentService.listCategorias()
            await state.update({ categorias })
            await flowDynamic(INC_CREATE_CATEGORY_ASK(formatCatalog(categorias)))
        } catch (err) {
            await flowDynamic(
                `${INC_CREATE_ERROR}\n${messageFromError(err) || UNEXPECTED_ERROR}`,
            )
            return gotoFlow(mainMenuFlow)
        }
    })
    .addAnswer(
        '',
        { capture: true },
        async (ctx, { state, fallBack }) => {
            const categorias = (await state.get('categorias')) ?? []
            const selected = resolveSelected(ctx.body, categorias)
            if (!selected) {
                return fallBack(INC_CREATE_CATEGORY_INVALID)
            }
            await state.update({ categoria: selected })
        },
    )
    .addAction(async (ctx, { state, flowDynamic }) => {
        const prioridades = await incidentService.listPrioridades()
        await state.update({ prioridades })
        await flowDynamic(INC_CREATE_PRIORITY_ASK(formatCatalog(prioridades)))
    })
    .addAnswer(
        '',
        { capture: true },
        async (ctx, { state, fallBack }) => {
            const prioridades = (await state.get('prioridades')) ?? []
            const selected = resolveSelected(ctx.body, prioridades)
            if (!selected) {
                return fallBack(INC_CREATE_PRIORITY_INVALID)
            }
            await state.update({ prioridad: selected })
        },
    )
    .addAction(async (ctx, { state, flowDynamic }) => {
        const user = await guardAuthenticated(state)
        if (!user) return

        try {
            const equipos = await incidentService.listEquipos(
                user.access_token,
                user.id_usuario,
            )
            await state.update({ equipos })
            await flowDynamic(
                equipos.length
                    ? INC_CREATE_EQUIPMENT_ASK(
                          `0. No aplica\n${formatEquipment(equipos)}`,
                      )
                    : INC_CREATE_EQUIPMENT_EMPTY,
            )
        } catch (err) {
            await state.update({ equipos: [] })
            await flowDynamic(INC_CREATE_EQUIPMENT_EMPTY)
        }
    })
    .addAnswer(
        '',
        { capture: true },
        async (ctx, { state, fallBack }) => {
            const equipos = (await state.get('equipos')) ?? []
            const input = ctx.body.trim()

            if (input === '0' || !equipos.length) {
                await state.update({ equipo: undefined })
                return
            }

            const selected = resolveEquipment(input, equipos)
            if (!selected) {
                return fallBack(INC_CREATE_EQUIPMENT_INVALID)
            }
            await state.update({ equipo: selected })
        },
    )
    .addAnswer(
        INC_CREATE_DESCRIPTION_ASK,
        { capture: true },
        async (ctx, { state, fallBack }) => {
            const descripcion = ctx.body.trim()
            if (descripcion.length < 5) {
                return fallBack(INC_CREATE_DESCRIPTION_INVALID)
            }
            await state.update({ descripcion })
        },
    )
    .addAnswer(
        INC_CREATE_PHOTO_ASK,
        { capture: true },
        async (ctx, { state, provider, fallBack }) => {
            const input = ctx.body.trim()

            if (input === '0' || input === 'omitir') {
                await state.update({ foto: undefined })
                return
            }

            const isMedia = /_event_media|_event_image|_event_document/.test(input)

            if (!isMedia) {
                return fallBack(INC_CREATE_PHOTO_INVALID)
            }

            try {
                await import('node:fs/promises').then(({ mkdir }) =>
                    mkdir('./temp/media', { recursive: true }),
                )
                const filePath = await provider.saveFile(ctx, {
                    path: './temp/media',
                })
                if (filePath === 'ERROR' || !filePath) {
                    return fallBack(INC_CREATE_PHOTO_UPLOAD_ERROR)
                }
                await state.update({ foto: { filePath } })
            } catch {
                return fallBack(INC_CREATE_PHOTO_UPLOAD_ERROR)
            }
        },
    )
    .addAction(async (ctx, { state, flowDynamic }) => {
        const asunto = await state.get('asunto')
        const categoria = await state.get('categoria')
        const prioridad = await state.get('prioridad')
        const equipo = await state.get('equipo')
        const descripcion = await state.get('descripcion')
        const foto = await state.get('foto')

        if (foto) {
            await flowDynamic(INC_CREATE_PHOTO_SUCCESS)
        }

        await flowDynamic(
            INC_CREATE_SUMMARY({
                asunto,
                categoria: categoria?.nombre ?? '',
                prioridad: prioridad?.nombre ?? '',
                equipo: formatEquipmentName(equipo),
                descripcion,
                foto: foto ? '✅ Adjuntada' : '❌ No adjuntada',
            }),
        )
        await flowDynamic(INC_CREATE_CONFIRM_ASK)
    })
    .addAnswer(
        '',
        { capture: true },
        async (ctx, { state, fallBack }) => {
            const option = ctx.body.trim()
            if (option === '1') {
                await state.update({
                    confirmado: true,
                    reiniciar: undefined,
                    cancelar: undefined,
                })
                return
            }
            if (option === '2') {
                await state.update({
                    confirmado: false,
                    reiniciar: true,
                    cancelar: undefined,
                })
                return
            }
            if (option === '3') {
                await state.update({
                    confirmado: false,
                    reiniciar: undefined,
                    cancelar: true,
                })
                return
            }
            return fallBack(INC_CREATE_CONFIRM_INVALID)
        },
    )
    .addAction(async (ctx, { state, gotoFlow, flowDynamic }) => {
        const user = await guardAuthenticated(state)
        if (!user) return gotoFlow(mainMenuFlow)

        const confirmado = await state.get('confirmado')
        const reiniciar = await state.get('reiniciar')
        const cancelar = await state.get('cancelar')

        if (cancelar) {
            await flowDynamic(INC_CREATE_CANCELED, { continue: false })
            return gotoFlow(mainMenuFlow)
        }

        if (reiniciar || !confirmado) {
            await state.update({
                asunto: undefined,
                categoria: undefined,
                prioridad: undefined,
                equipo: undefined,
                descripcion: undefined,
                foto: undefined,
                confirmado: undefined,
                reiniciar: undefined,
                cancelar: undefined,
            })
            return gotoFlow(createIncidentFlow)
        }

        const categoria = await state.get('categoria')
        const prioridad = await state.get('prioridad')
        const equipo = await state.get('equipo')
        const asunto = await state.get('asunto')
        const descripcion = await state.get('descripcion')
        const foto = await state.get('foto')

        try {
            const ticket = await incidentService.create(
                user.access_token,
                user.id_usuario,
                {
                    id_categoria: categoria.id,
                    id_prioridad: prioridad.id,
                    id_equipo: equipo?.id_equipo,
                    asunto,
                    descripcion,
                },
            )

            if (foto?.filePath) {
                try {
                    const { readFile } = await import('node:fs/promises')
                    const buffer = await readFile(foto.filePath)
                    await incidentService.uploadAdjunto(
                        user.access_token,
                        ticket.id_ticket,
                        new Uint8Array(buffer),
                        `foto-${ticket.id_ticket}.jpg`,
                    )
                } catch {
                    // La foto no bloquea el registro del ticket
                }
            }

            const estado = ticket.estado?.nombre ?? 'Nuevo'
            let responsable = formatResponsable(ticket.responsable)

            try {
                const list = await incidentService.listByUser(
                    user.access_token,
                    user.id_usuario,
                )
                const created = list.find((t) => t.id_ticket === ticket.id_ticket)
                if (created) {
                    responsable = created.responsable
                }
            } catch {
                // Se mantiene el responsable de la respuesta de creación
            }

            await flowDynamic(
                INC_CREATE_SUCCESS(ticket.codigo, estado, responsable),
                { continue: false },
            )
            await flowDynamic(INC_CREATE_TEAM_MESSAGE, { continue: false })
        } catch (err) {
            await flowDynamic(
                `${INC_CREATE_ERROR}\n${messageFromError(err) || UNEXPECTED_ERROR}`,
                { continue: false },
            )
        }
        return gotoFlow(mainMenuFlow)
    })

export default createIncidentFlow