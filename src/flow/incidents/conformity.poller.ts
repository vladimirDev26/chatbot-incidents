import type { CoreClass } from '@builderbot/bot'
import { conformityFlow } from '~/flow/incidents/conformity.flow'
import { INC_CONFORMITY_ASK } from '~/flow/incidents/incident.messages'
import { incidentService } from '~/services/incident.service'
import { activeSessionService } from '~/services/active-session.service'
import type { ActiveSession } from '~/services/active-session.service'
import { IncidentState } from '~/core/enums/incident-state.enum'
import type { IncidentSummary, PendingConformity } from '~/core/types/bot.types'

const askedTickets = new Map<string, number>()

let running = false

type PrevMessage = {
    ref?: string
    created_at?: string
    createdAt?: string
    [key: string]: unknown
}

const isRecentlyActive = async (
    bot: CoreClass,
    waId: string,
    idleMs: number,
): Promise<boolean> => {
    try {
        const db = bot.database as unknown as {
            getPrevByNumber?: (from: string) => Promise<PrevMessage | undefined>
        }
        const last = await db?.getPrevByNumber?.(waId)
        const timestamp = last?.created_at ?? last?.createdAt
        if (!timestamp) return false
        return Date.now() - new Date(timestamp).getTime() < idleMs
    } catch {
        return false
    }
}

const isPendingConformity = (ticket: IncidentSummary): boolean =>
    ticket.estado === IncidentState.RESUELTO && !ticket.conformidad

const buildCaptureContext = (bot: CoreClass, ask: string) => {
    const captureStep = conformityFlow.toJson().find((step) => step.options?.capture)
    if (!captureStep) return undefined
    const serialized = bot.flowClass.findSerializeByRef(captureStep.ref)
    if (!serialized) return undefined
    return {
        ...serialized,
        answer: ask,
        options: { ...serialized.options, capture: true },
    }
}

const evaluateSession = async (
    bot: CoreClass,
    { waId, user }: ActiveSession,
    idleMs: number,
) => {
    if (await isRecentlyActive(bot, waId, idleMs)) return

    try {
        const tickets = await incidentService.listByUser(
            user.access_token,
            user.id_usuario,
        )

        const pending = tickets.find(isPendingConformity)
        if (!pending) {
            askedTickets.delete(waId)
            return
        }

        const asked = askedTickets.get(waId)
        if (asked === pending.id_ticket) return

        if (asked !== undefined) {
            const prevStillOpen = tickets.some(
                (ticket) => ticket.id_ticket === asked && !ticket.conformidad,
            )
            if (prevStillOpen) return
        }

        const pendingConformidad: PendingConformity = {
            id_ticket: pending.id_ticket,
            codigo: pending.codigo,
            asunto: pending.asunto,
        }
        await bot.stateHandler.updateState({ from: waId })({ pendingConformidad })

        const ask = INC_CONFORMITY_ASK(
            pending.codigo,
            pending.asunto,
            pending.estado,
        )
        const context = buildCaptureContext(bot, ask)
        if (!context) return

        await bot.queuePrincipal.enqueue(
            waId,
            () => bot.sendProviderAndSave(waId, context),
            context.ref,
        )
        askedTickets.set(waId, pending.id_ticket)
    } catch (err) {
        console.error(
            `[conformidad] Error al evaluar la sesión ${waId}:`,
            err instanceof Error ? err.message : err,
        )
    }
}

const tick = async (bot: CoreClass, idleMs: number) => {
    if (running) return
    running = true
    try {
        await Promise.all(
            activeSessionService
                .getAll()
                .map((session) => evaluateSession(bot, session, idleMs)),
        )
    } finally {
        running = false
    }
}

export const startConformityPoller = (
    bot: CoreClass,
    intervalMs: number,
    idleMs: number,
): (() => void) => {
    const timer = setInterval(() => void tick(bot, idleMs), intervalMs)
    void tick(bot, idleMs)
    return () => clearInterval(timer)
}