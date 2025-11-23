import axios from 'axios'
import { settings } from 'src/config'

class EvolutionService {
	constructor() {
		this.baseURL = settings.EVOLUTION_API_URL
		this.apiKey = settings.EVOLUTION_API_KEY
		this.instanceName = settings.EVOLUTION_INSTANCE_NAME
	}

	/**
	 * Cria um cliente axios configurado para a Evolution API
	 * @returns {Object} - Instância do axios
	 */
	getClient() {
		return axios.create({
			baseURL: this.baseURL,
			headers: {
				'Content-Type': 'application/json',
				apikey: this.apiKey,
			},
		})
	}

	/**
	 * Envia uma mensagem de texto para o WhatsApp
	 * @param {string} to - Número do destinatário (formato: 5511999999999@s.whatsapp.net)
	 * @param {string} text - Texto da mensagem
	 * @returns {Promise<Object>} - Resposta da API
	 */
	async sendTextMessage(to, text) {
		try {
			const client = this.getClient()
			const response = await client.post(
				`/message/sendText/${this.instanceName}`,
				{
					number: to,
					text: text,
				},
			)
			return response.data
		} catch (error) {
			console.error('Erro ao enviar mensagem para WhatsApp:', error)
			throw error
		}
	}

	/**
	 * Envia uma mensagem com status de "digitando..."
	 * @param {string} to - Número do destinatário
	 * @returns {Promise<Object>} - Resposta da API
	 */
	async sendPresenceTyping(to) {
		try {
			const client = this.getClient()
			const response = await client.post(
				`/chat/presence/${this.instanceName}`,
				{
					number: to,
					presence: 'composing',
				},
			)
			return response.data
		} catch (error) {
			console.error('Erro ao enviar presença:', error)
			// Não lançar erro, apenas logar
		}
	}

	/**
	 * Marca mensagens como lidas
	 * @param {string} remoteJid - JID do remetente
	 * @param {string} messageId - ID da mensagem
	 * @returns {Promise<Object>} - Resposta da API
	 */
	async markAsRead(remoteJid, messageId) {
		try {
			const client = this.getClient()
			const response = await client.post(
				`/chat/markMessageAsRead/${this.instanceName}`,
				{
					readMessages: [
						{
							remoteJid: remoteJid,
							id: messageId,
							fromMe: false,
						},
					],
				},
			)
			return response.data
		} catch (error) {
			console.error('Erro ao marcar mensagem como lida:', error)
			// Não lançar erro, apenas logar
		}
	}
}

export const evolutionService = new EvolutionService()
