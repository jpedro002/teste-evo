/**
 * Exemplo de uso do GeminiService com validações Zod e Redis
 * Este arquivo demonstra como integrar o serviço em suas rotas/controllers
 */

import { geminiService } from 'src/services'
import { generateContentSchema, sendMessageSchema } from 'src/services/gemini.validation'

/**
 * Exemplo 1: Enviar mensagem para Gemini
 * POST /chat/send
 * Body: { message: string, phoneNumber: string }
 */
export const sendChatMessage = async (request, reply) => {
    try {
        // Validação automática com Zod
        const { message, phoneNumber } = sendMessageSchema.parse(request.body)

        // Enviar para Gemini (com Redis)
        const response = await geminiService.sendMessage(message, phoneNumber)

        return reply.code(200).send({
            success: true,
            data: {
                message,
                phoneNumber,
                response,
                timestamp: new Date(),
            },
        })
    } catch (error) {
        return reply.code(400).send({
            success: false,
            error: error.message,
        })
    }
}

/**
 * Exemplo 2: Gerar conteúdo simples
 * POST /gemini/generate
 * Body: { prompt: string }
 */
export const generateGeminiContent = async (request, reply) => {
    try {
        // Validação automática com Zod
        const { prompt } = generateContentSchema.parse(request.body)

        // Gerar conteúdo
        const content = await geminiService.generateContent(prompt)

        return reply.code(200).send({
            success: true,
            data: {
                prompt,
                content,
                timestamp: new Date(),
            },
        })
    } catch (error) {
        return reply.code(400).send({
            success: false,
            error: error.message,
        })
    }
}

/**
 * Exemplo 3: Limpar sessão de chat
 * DELETE /chat/session/:phoneNumber
 */
export const clearUserSession = async (request, reply) => {
    try {
        const { phoneNumber } = request.params

        await geminiService.clearChatSession(phoneNumber)

        return reply.code(200).send({
            success: true,
            message: `Sessão do telefone ${phoneNumber} removida com sucesso`,
        })
    } catch (error) {
        return reply.code(400).send({
            success: false,
            error: error.message,
        })
    }
}

/**
 * Exemplo de inicialização na aplicação
 * No seu app.js ou index.js
 */
export const initializeGeminiService = async () => {
    try {
        await geminiService.connect()
        console.log('✅ GeminiService conectado com Redis')
    } catch (error) {
        console.error('❌ Erro ao conectar GeminiService:', error)
        process.exit(1)
    }
}

/**
 * Exemplo de shutdown graceful
 */
export const shutdownGeminiService = async () => {
    try {
        await geminiService.disconnect()
        console.log('✅ GeminiService desconectado')
    } catch (error) {
        console.error('❌ Erro ao desconectar GeminiService:', error)
    }
}
