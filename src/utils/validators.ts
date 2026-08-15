import { REGEX } from '~/core/constants/bot.constants'

export const isValidDNI = (value: string) => REGEX.DNI.test(value.trim())

export const isValidEmail = (value: string) => REGEX.EMAIL.test(value.trim())

export const isNotEmpty = (value: string) => value.trim().length > 0

export const isValidNumber = (value: string) => /^[0-9]+$/.test(value.trim())