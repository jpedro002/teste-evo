import { createClient } from 'redis'
import { settings } from 'src/config'

class RedisService {
    constructor() {
        this.client = null
        this.connected = false
    }

    /**
     * Conecta ao Redis
     */
    async connect() {
        try {
            this.client = createClient({
                host: settings.REDIS_HOST,
                port: settings.REDIS_PORT,
                password: settings.REDIS_PASSWORD,
                db: settings.REDIS_DB,
                lazyConnect: true,
            })

            this.client.on('error', (err) => {
                console.error('Erro Redis:', err)
            })

            await this.client.connect()
            this.connected = true
            console.log('✅ Redis conectado com sucesso')
        } catch (error) {
            console.error('❌ Erro ao conectar ao Redis:', error)
            throw error
        }
    }

    /**
     * Desconecta do Redis
     */
    async disconnect() {
        if (this.client) {
            await this.client.disconnect()
            this.connected = false
        }
    }

    /**
     * Define um valor no Redis
     * @param {string} key - Chave
     * @param {any} value - Valor (será serializado em JSON)
     * @param {number} ttl - Tempo de expiração em segundos (opcional)
     */
    async set(key, value, ttl = null) {
        try {
            const serialized = JSON.stringify(value)
            if (ttl) {
                await this.client.setEx(key, ttl, serialized)
            } else {
                await this.client.set(key, serialized)
            }
        } catch (error) {
            console.error(`Erro ao definir chave ${key}:`, error)
            throw error
        }
    }

    /**
     * Obtém um valor do Redis
     * @param {string} key - Chave
     * @returns {Promise<any>} - Valor desserializado ou null
     */
    async get(key) {
        try {
            const value = await this.client.get(key)
            return value ? JSON.parse(value) : null
        } catch (error) {
            console.error(`Erro ao obter chave ${key}:`, error)
            throw error
        }
    }

    /**
     * Remove uma chave do Redis
     * @param {string} key - Chave
     */
    async del(key) {
        try {
            await this.client.del(key)
        } catch (error) {
            console.error(`Erro ao deletar chave ${key}:`, error)
            throw error
        }
    }

    /**
     * Verifica se uma chave existe
     * @param {string} key - Chave
     * @returns {Promise<boolean>}
     */
    async exists(key) {
        try {
            const result = await this.client.exists(key)
            return result === 1
        } catch (error) {
            console.error(`Erro ao verificar existência da chave ${key}:`, error)
            throw error
        }
    }

    /**
     * Define tempo de expiração para uma chave
     * @param {string} key - Chave
     * @param {number} seconds - Segundos até expiração
     */
    async expire(key, seconds) {
        try {
            await this.client.expire(key, seconds)
        } catch (error) {
            console.error(`Erro ao expirar chave ${key}:`, error)
            throw error
        }
    }

    /**
     * Obtém cliente Redis bruto para operações customizadas
     */
    getClient() {
        return this.client
    }
}

export const redisService = new RedisService()
