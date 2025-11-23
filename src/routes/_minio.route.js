import { listObjects } from 'src/controllers/_minio.controller'
import { z } from 'zod'

export default async function minioRoutes(fastify) {
	fastify.get('/list', {
		schema: {
			tags: ['MinIO'],
			summary: 'Listar objetos do bucket',
			querystring: z.object({
				prefix: z.string().optional(),
				recursive: z.string().optional()
			}),
			response: {
				200: z.object({
					success: z.boolean(),
					data: z.object({
						bucket: z.string(),
						objects: z.array(z.any()),
						count: z.number()
					})
				})
			}
		},
		handler: listObjects
	})
}