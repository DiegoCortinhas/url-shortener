import { FastifyInstance } from 'fastify';
import fp from 'fastify-plugin';

export default fp(async function (fastify: FastifyInstance) {
    await fastify.register(import('@fastify/rate-limit'), {
        max: 100, // máximo geral
        timeWindow: '1 minute',
        errorResponseBuilder: function (request, context) {
            return {
                success: false,
                message: `Rate limit excedido. Você atingiu o máximo de ${context.max} requisições em ${context.after}. Tente novamente em alguns instantes.`,
                retryAfter: context.after
            };
        },
        addHeaders: {
            'x-ratelimit-limit': true,
            'x-ratelimit-remaining': true,
            'x-ratelimit-reset': true,
            'retry-after': true
        }
    });
});