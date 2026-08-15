export interface UtlRoles {
    id_rol: number
    nombre: string
}

export interface Area {
    id_area: number
    nombre: string
}

export interface BackendUsuario {
    id_usuario: number
    nombres: string
    apellidos: string
    documento?: string
    correo: string
    celular?: string
    cargo?: string
    id_area: number
    id_rol: number
    rol?: UtlRoles
    area?: Area
    estado_registro?: number
}

export interface LoginResponse {
    access_token: string | null
    usuario: BackendUsuario
}

export interface SessionUser {
    access_token: string
    id_usuario: number
    nombres: string
    apellidos: string
    documento: string
    correo: string
    rolNombre: string
    areaNombre: string
    celular?: string
}