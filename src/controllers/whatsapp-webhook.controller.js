import { evolutionService } from 'src/services/evolution.service'
import { geminiService } from 'src/services/gemini.service'

export const whatsappWebhookController = () => {
	/**
	 * Processa eventos do webhook da Evolution API
	 * @param {Object} request - Requisição do Fastify
	 * @param {Object} reply - Resposta do Fastify
	 */
	const _handleWebhook = async (request, reply) => {
		try {
			const event = request.body

			console.log('Evento recebido:', JSON.stringify(event, null, 2))

			// Verifica se é uma mensagem recebida
			if (event.event === 'messages.upsert') {
				const message = event.data

				// Ignora mensagens enviadas por nós mesmos
				if (message.key?.fromMe) {
					return reply.code(200).send({ status: 'ignored', reason: 'own_message' })
				}

				// Extrai informações da mensagem
				const remoteJid = message.key?.remoteJid
				const messageId = message.key?.id
				const messageType = message.messageType
				const phoneNumber = remoteJid?.split('@')[0] // Remove @s.whatsapp.net

				// Só processa mensagens de texto (conversation ou extendedTextMessage)
				let textMessage = null
				if (messageType === 'conversation' && message.message?.conversation) {
					textMessage = message.message.conversation
				} else if (
					messageType === 'extendedTextMessage' &&
					message.message?.extendedTextMessage?.text
				) {
					textMessage = message.message.extendedTextMessage.text
				}

				if (!textMessage || !remoteJid) {
					return reply
						.code(200)
						.send({ status: 'ignored', reason: 'not_text_message' })
				}

				// Marca a mensagem como lida
				await evolutionService.markAsRead(remoteJid, messageId)

				// Envia status de "digitando..."
				await evolutionService.sendPresenceTyping(phoneNumber)

				// Envia a mensagem para o Gemini e obtém resposta
				const geminiResponse = await geminiService.sendMessage(
					textMessage,
					phoneNumber,
				)

				// Envia a resposta de volta para o WhatsApp
				await evolutionService.sendTextMessage(phoneNumber, geminiResponse)

				return reply.code(200).send({
					status: 'success',
					message: 'Mensagem processada e respondida',
				})
			}

			// Para outros tipos de eventos, apenas retorna sucesso
			return reply
				.code(200)
				.send({ status: 'success', message: 'Evento recebido' })
		} catch (error) {
			console.error('Erro ao processar webhook:', error)
			return reply.code(500).send({
				status: 'error',
				message: error.message,
			})
		}
	}

	/**
	 * Endpoint de teste para verificar se o webhook está funcionando
	 * @param {Object} request - Requisição do Fastify
	 * @param {Object} reply - Resposta do Fastify
	 */
	const _healthCheck = async (_request, reply) => {
		return reply.code(200).send({
			status: 'ok',
			message: 'Webhook está funcionando',
			timestamp: new Date().toISOString(),
		})
	}

	/**
	 * Limpa o histórico de chat de um número específico
	 * @param {Object} request - Requisição do Fastify
	 * @param {Object} reply - Resposta do Fastify
	 */
	const _clearChatHistory = async (request, reply) => {
		try {
			const { phoneNumber } = request.params

			geminiService.clearChatSession(phoneNumber)

			return reply.code(200).send({
				status: 'success',
				message: `Histórico de chat limpo para ${phoneNumber}`,
			})
		} catch (error) {
			console.error('Erro ao limpar histórico:', error)
			return reply.code(500).send({
				status: 'error',
				message: error.message,
			})
		}
	}

	return {
		handleWebhook: _handleWebhook,
		healthCheck: _healthCheck,
		clearChatHistory: _clearChatHistory,
	}
}
