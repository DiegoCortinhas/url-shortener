import { FastifyRequest, FastifyReply } from 'fastify';
import { requestLoggerMiddleware } from '../middleware/requestLogger';
import { securityHeaders } from '../middleware/security';

export async function onRequestHook(
    request: FastifyRequest,
    reply: FastifyReply
) {
    // Aplicar middlewares
    await requestLoggerMiddleware(request, reply);
    await securityHeaders(request, reply);
}