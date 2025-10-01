import { FastifyInstance } from 'fastify';
import fp from 'fastify-plugin';

export default fp(async function (fastify: FastifyInstance) {
    await fastify.register(import('@fastify/cors'), {
        origin: (origin, callback) => {
            // Permitir requisições sem origin (ex: Postman, apps mobile)
            if (!origin) {
                callback(null, true);
                return;
            }

            const hostname = new URL(origin).hostname;

            // Permitir localhost em qualquer porta para desenvolvimento
            if (hostname === 'localhost' || hostname === '127.0.0.1' ||
                origin === process.env.FRONTEND_URL) {
                callback(null, true);
                return;
            }

            // Em produção, verificar lista de domínios permitidos
            if (process.env.NODE_ENV === 'production') {
                const allowedOrigins = process.env.ALLOWED_ORIGINS?.split(',') || [];
                if (allowedOrigins.includes(origin)) {
                    callback(null, true);
                    return;
                }
            }

            callback(new Error('Não permitido pelo CORS'), false);
        },
        credentials: true,
        methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS', 'PATCH'],
        allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With']
    });
});