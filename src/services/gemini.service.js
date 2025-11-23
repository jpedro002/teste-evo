import { GoogleGenerativeAI } from '@google/generative-ai'
import { settings } from 'src/config'
import { redisService } from './_redis.service'
import {
	clearOldSessionsSchema,
	clearSessionSchema,
	generateContentSchema,
	sendMessageSchema,
} from './gemini.validation'

class GeminiService {
	constructor() {
		this.genAI = new GoogleGenerativeAI(settings.GEMINI_API_KEY)
		this.model = this.genAI.getGenerativeModel({
			model: 'gemini-2.0-flash-exp',
		})
		this.redisKeyPrefix = 'gemini:chat:'
	}

	/**
	 * Conecta ao serviço de cache Redis
	 */
	async connect() {
		await redisService.connect()
	}

	/**
	 * Obtém ou cria uma sessão de chat para um número de telefone
	 * @param {string} phoneNumber - Número de telefone do usuário
	 * @returns {Object} - Sessão de chat
	 */
	async getChatSession(phoneNumber) {
		const cacheKey = `${this.redisKeyPrefix}${phoneNumber}`

		// Tenta recuperar do Redis
		let history = await redisService.get(cacheKey)

		// Se não existe, cria nova sessão com histórico vazio
		if (!history) {
			history = []
		}

		const chat = this.model.startChat({
			history,
			generationConfig: {
				maxOutputTokens: 1000,
				temperature: 0.7,
			},
		})

		return { chat, cacheKey }
	}

	/**
	 * Limpa a sessão de chat de um número específico
	 * @param {string} phoneNumber - Número de telefone do usuário
	 */
	async clearChatSession(phoneNumber) {
		const validatedData = clearSessionSchema.parse({ phoneNumber })
		const cacheKey = `${this.redisKeyPrefix}${validatedData.phoneNumber}`
		await redisService.del(cacheKey)
		console.log(`✅ Sessão de chat para ${validatedData.phoneNumber} removida`)
	}

	/**
	 * Limpa todas as sessões de chat mais antigas que X minutos
	 * @param {number} minutes - Minutos de inatividade para limpar
	 */
	async clearOldSessions(minutes = 30) {
		const validatedData = clearOldSessionsSchema.parse({ minutes })
		console.log(`⏱️ Limpando sessões com mais de ${validatedData.minutes} minutos de inatividade`)
		// Nota: Para implementação completa, seria necessário usar SCAN do Redis
		// e verificar timestamps de última atividade. Por enquanto, apenas log informativo.
	}

	/**
	 * Envia uma mensagem para o Gemini e obtém resposta
	 * @param {string} message - Mensagem do usuário
	 * @param {string} phoneNumber - Número de telefone para contexto
	 * @returns {Promise<string>} - Resposta do Gemini
	 */
	async sendMessage(message, phoneNumber) {
		try {
			// Validar entrada
			const validatedData = sendMessageSchema.parse({ message, phoneNumber })

			const { chat, cacheKey } = await this.getChatSession(validatedData.phoneNumber)

			// Enviar mensagem para Gemini
			const result = await chat.sendMessage(validatedData.message)
			const responseText = result.response.text()

			// Recuperar histórico atualizado e salvar no Redis
			const updatedHistory = chat.getHistory()
			await redisService.set(cacheKey, updatedHistory, settings.REDIS_CHAT_TTL)

			console.log(
				`✅ Mensagem processada para ${validatedData.phoneNumber}: ${validatedData.message.substring(0, 50)}...`
			)

			return responseText
		} catch (error) {
			if (error.name === 'ZodError') {
				console.error('❌ Erro de validação:', error.errors)
				throw new Error(`Dados inválidos: ${error.errors.map((e) => e.message).join(', ')}`)
			}
			console.error('❌ Erro ao enviar mensagem para Gemini:', error)
			throw error
		}
	}

	/**
	 * Gera uma resposta simples sem histórico
	 * @param {string} prompt - Prompt para o Gemini
	 * @returns {Promise<string>} - Resposta do Gemini
	 */
	async generateContent(prompt) {
		try {
			// Validar entrada
			const validatedData = generateContentSchema.parse({ prompt })

			const result = await this.model.generateContent(validatedData.prompt)
			const responseText = result.response.text()

			console.log(`✅ Conteúdo gerado: ${validatedData.prompt.substring(0, 50)}...`)

			return responseText
		} catch (error) {
			if (error.name === 'ZodError') {
				console.error('❌ Erro de validação:', error.errors)
				throw new Error(`Dados inválidos: ${error.errors.map((e) => e.message).join(', ')}`)
			}
			console.error('❌ Erro ao gerar conteúdo com Gemini:', error)
			throw error
		}
	}

	/**
	 * Desconecta do Redis
	 */
	async disconnect() {
		await redisService.disconnect()
	}
}

export const geminiService = new GeminiService()

