import type { SessionUser } from '~/core/types/user.types'

export interface ActiveSession {
    waId: string
    user: SessionUser
}

const sessions = new Map<string, SessionUser>()

export const activeSessionService = {
    register(waId: string, user: SessionUser): void {
        sessions.set(waId, user)
    },

    unregister(waId: string): void {
        sessions.delete(waId)
    },

    has(waId: string): boolean {
        return sessions.has(waId)
    },

    getAll(): ActiveSession[] {
        return Array.from(sessions.entries()).map(([waId, user]) => ({ waId, user }))
    },
}