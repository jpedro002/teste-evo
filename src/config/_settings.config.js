import path from 'node:path'
import dotenv from 'dotenv'

dotenv.config({ path: path.join(__dirname, '../../', '.env') })

const PORT = process.env.PORT || 3000
const JWT_ALGORITHM = process.env.JWT_ALGORITHM || 'HS256'
const JWT_SECRET = process.env.JWT_SECRET || 'default_secret_key'
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '24h'
const JWT_REFRESH_EXPIRES_IN = process.env.JWT_REFRESH_EXPIRES_IN || '7d'
const DOC_PATH = path.resolve(__dirname, '..', 'public')
const DOC_SIZE = 10 * 1024 * 1024
const CORS_ORIGIN =
	process.env.CORS_ORIGIN || 'http://localhost:3000,http://localhost:3001'
const NODE_ENV = process.env.NODE_ENV || 'development'

// MinIO Settings
const MINIO_ENDPOINT = process.env.MINIO_ENDPOINT || ''
const MINIO_PORT = Number.parseInt(process.env.MINIO_PORT, 10) || 9000
const MINIO_ACCESS_KEY = process.env.MINIO_ACCESS_KEY || ''
const MINIO_SECRET_KEY = process.env.MINIO_SECRET_KEY || ''
const MINIO_USE_SSL = process.env.MINIO_USE_SSL === 'true'
const MINIO_BUCKET_NAME =
	process.env.MINIO_BUCKET_NAME || 'fiscalizacao-demandas'
const MINIO_REGION = process.env.MINIO_REGION || '' // Vazio para self-hosted

// Evolution API Settings
const EVOLUTION_API_URL = process.env.EVOLUTION_API_URL || 'http://localhost:8080'
const EVOLUTION_API_KEY = process.env.EVOLUTION_API_KEY || ''
const EVOLUTION_INSTANCE_NAME = process.env.EVOLUTION_INSTANCE_NAME || ''

// Gemini API Settings
const GEMINI_API_KEY = process.env.GEMINI_API_KEY || ''

// Redis Settings
const REDIS_HOST = process.env.REDIS_HOST || 'localhost'
const REDIS_PORT = Number.parseInt(process.env.REDIS_PORT, 10) || 6379
const REDIS_PASSWORD = process.env.REDIS_PASSWORD || ''
const REDIS_DB = Number.parseInt(process.env.REDIS_DB, 10) || 0
const REDIS_CHAT_TTL = Number.parseInt(process.env.REDIS_CHAT_TTL, 10) || 86400 // 24 horas

// console.log(process.env.MINIO_ACCESS_KEY, process.env)

const settings = {
	PORT,
	JWT_ALGORITHM,
	JWT_SECRET,
	JWT_EXPIRES_IN,
	JWT_REFRESH_EXPIRES_IN,
	CORS_ORIGIN,
	DOC_PATH,
	DOC_SIZE,
	NODE_ENV,
	// MinIO Settings
	MINIO_ENDPOINT,
	MINIO_PORT,
	MINIO_ACCESS_KEY,
	MINIO_SECRET_KEY,
	MINIO_USE_SSL,
	MINIO_BUCKET_NAME,
	MINIO_REGION,
	// Evolution API Settings
	EVOLUTION_API_URL,
	EVOLUTION_API_KEY,
	EVOLUTION_INSTANCE_NAME,
	// Gemini API Settings
	GEMINI_API_KEY,
	// Redis Settings
	REDIS_HOST,
	REDIS_PORT,
	REDIS_PASSWORD,
	REDIS_DB,
	REDIS_CHAT_TTL,
}

export { settings }
