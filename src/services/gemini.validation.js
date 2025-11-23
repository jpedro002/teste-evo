import { z } from 'zod'

/**
 * Schema de validação para mensagem de chat
 */
export const sendMessageSchema = z.object({
    message: z.string().min(1, 'Mensagem não pode estar vazia').max(10000, 'Mensagem muito longa'),
    phoneNumber: z.string().regex(/^\d+$/, 'Número de telefone inválido'),
})

/**
 * Schema de validação para limpeza de sessão
 */
export const clearSessionSchema = z.object({
    phoneNumber: z.string().regex(/^\d+$/, 'Número de telefone inválido'),
})

/**
 * Schema de validação para geração de conteúdo
 */
export const generateContentSchema = z.object({
    prompt: z.string().min(1, 'Prompt não pode estar vazio').max(10000, 'Prompt muito longo'),
})

/**
 * Schema de validação para limpeza de sessões antigas
 */
export const clearOldSessionsSchema = z.object({
    minutes: z.number().int().positive('Minutos deve ser positivo').optional().default(30),
})

