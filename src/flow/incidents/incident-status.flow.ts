import { addKeyword } from '@builderbot/bot'
import { guardAuthenticated } from '~/bot/middlewares/authentication.middleware'
import { incidentService } from '~/services/incident.service'
import { messageFromError } from '~/bot/handlers/error.handler'
import { formatIncidentList } from '~/utils/format-message'
import { mainMenuFlow } from '~/flow/main-menu/main-menu.flow'
import {
    INC_CREATE_ERROR,
    INC_STATUS_SUBMENU_ASK,
    INC_STATUS_SUBMENU_INVALID,
    INC_STATUS_LIST_TITLE,
    INC_STATUS_EMPTY,
    INC_STATUS_LIST_FOOTER,
    INC_STATUS_NO_MORE,
    INC_STATUS_NAV_INVALID,
} from '~/flow/incidents/incident.messages'

const UNEXPECTED_ERROR = 'Ocurrió un error inesperado'

const FILTER_KEYS = ['pendientes', 'resueltos', 'cerrados', 'todas'] as const

const FILTER_TITLES: Record<string, string> = {
    pendientes: 'Pendientes',
    resueltos: 'Resueltos',
    cerrados: 'Cerrados',
    todas: 'Todas',
}

const resetListState = async (state) =>
    state.update({
        filtroLista: undefined,
        pageLista: 1,
        hasMoreLista: false,
    })

const sendIncidentPage = async ({
    user,
    filter,
    page,
    state,
    flowDynamic,
    gotoFlow,
    onFatal = () => gotoFlow(incidentStatusFlow),
}): Promise<boolean> => {
    try {
        const { items, hasMore, viewPage, total } =
            await incidentService.listByPage(
                user.access_token,
                user.id_usuario,
                filter,
                page,
            )
        await state.update({ pageLista: viewPage, hasMoreLista: hasMore })

        if (!items.length) {
            await state.update({
                filtroLista: undefined,
                pageLista: 1,
                hasMoreLista: false,
            })
            await flowDynamic(INC_STATUS_EMPTY(filter), { continue: false })
            await gotoFlow(incidentStatusFlow)
            return false
        }

        const list = formatIncidentList(items, '')
        await flowDynamic(
            `${INC_STATUS_LIST_TITLE(
                FILTER_TITLES[filter] ?? filter,
                total,
                viewPage,
            )}${list}`,
            { continue: false },
        )
        return true
    } catch (err) {
        await flowDynamic(
            `${INC_CREATE_ERROR}\n${messageFromError(err) || UNEXPECTED_ERROR}`,
            { continue: false },
        )
        await onFatal()
        return false
    }
}

export const paginatedListFlow = addKeyword(['lista-incidencias'])
    .addAction(async (ctx, { state, gotoFlow, flowDynamic }) => {
        const user = await guardAuthenticated(state)
        if (!user) return gotoFlow(mainMenuFlow)

        const filter = (await state.get('filtroLista')) ?? 'todas'
        const viewPage = (await state.get('pageLista')) ?? 1

        const ok = await sendIncidentPage({
            user,
            filter,
            page: viewPage,
            state,
            flowDynamic,
            gotoFlow,
        })
        if (ok) {
            return gotoFlow(listNavFlow)
        }
    })

export const listNavFlow = addKeyword(['lista-nav'])
    .addAnswer(
        INC_STATUS_LIST_FOOTER,
        { capture: true },
        async (ctx, { state, gotoFlow, fallBack, flowDynamic }) => {
            const user = await guardAuthenticated(state)
            if (!user) return gotoFlow(mainMenuFlow)

            const response = ctx.body.trim().toLowerCase()

            if (response === 'siguiente') {
                const hasMore = await state.get('hasMoreLista')
                if (!hasMore) {
                    return fallBack(INC_STATUS_NO_MORE)
                }
                const filter = (await state.get('filtroLista')) ?? 'todas'
                const page = (await state.get('pageLista')) ?? 1
                const ok = await sendIncidentPage({
                    user,
                    filter,
                    page: page + 1,
                    state,
                    flowDynamic,
                    gotoFlow,
                })
                if (ok) {
                    return gotoFlow(listNavFlow)
                }
                return
            }

            if (response === 'atras' || response === 'volver') {
                await resetListState(state)
                return gotoFlow(incidentStatusFlow)
            }

            if (response === 'menu') {
                await resetListState(state)
                return gotoFlow(mainMenuFlow)
            }

            return fallBack(INC_STATUS_NAV_INVALID)
        },
    )

export const incidentStatusFlow = addKeyword(['mis incidencias'])
    .addAnswer(
        INC_STATUS_SUBMENU_ASK,
        { capture: true },
        async (ctx, { state, gotoFlow, fallBack }) => {
            const user = await guardAuthenticated(state)
            if (!user) return gotoFlow(mainMenuFlow)

            const option = ctx.body.trim()
            if (option === '5') {
                return gotoFlow(mainMenuFlow)
            }
            if (!['1', '2', '3', '4'].includes(option)) {
                return fallBack(INC_STATUS_SUBMENU_INVALID)
            }
            const filter = FILTER_KEYS[Number(option) - 1]
            await state.update({ filtroLista: filter, pageLista: 1 })
            return gotoFlow(paginatedListFlow)
        },
    )

export default incidentStatusFlow