import { whatsappWebhookController } from 'src/controllers/whatsapp-webhook.controller'
import { z } from 'zod'

/**
 * Rotas para webhook do WhatsApp
 * @param {Object} fastify - Instância do Fastify
 */
export async function whatsappWebhookRoutes(fastify) {
	const controller = whatsappWebhookController()

	// Endpoint principal do webhook para receber eventos da Evolution API
	fastify.post('/whatsapp', {
		schema: {
			description: 'Webhook para receber eventos da Evolution API',
			tags: ['Webhook'],
			body: z.object({
				event: z.string().optional(),
				instance: z.string().optional(),
				data: z.any().optional(),
			}),
			response: {
				200: z.object({
					status: z.string(),
					message: z.string(),
				}),
			},
		},
		handler: controller.handleWebhook,
	})

	// Health check do webhook
	fastify.get('/whatsapp/health', {
		schema: {
			description: 'Verifica se o webhook está funcionando',
			tags: ['Webhook'],
			response: {
				200: z.object({
					status: z.string(),
					message: z.string(),
					timestamp: z.string(),
				}),
			},
		},
		handler: controller.healthCheck,
	})

	// Limpar histórico de chat de um número
	fastify.delete('/whatsapp/chat/:phoneNumber', {
		schema: {
			description: 'Limpa o histórico de chat com um número específico',
			tags: ['Webhook'],
			params: z.object({
				phoneNumber: z.string(),
			}),
			response: {
				200: z.object({
					status: z.string(),
					message: z.string(),
				}),
			},
		},
		handler: controller.clearChatHistory,
	})
}
