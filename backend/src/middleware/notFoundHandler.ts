import { FastifyRequest, FastifyReply } from 'fastify';
import { errorResponse } from '../utils/response';

export async function notFoundHandler(
    request: FastifyRequest,
    reply: FastifyReply
) {
    const requestId = request.headers['x-request-id'] as string;

    request.log.warn({
        requestId,
        method: request.method,
        url: request.url
    }, 'Route not found');

    return reply.code(404).send(
        errorResponse('Rota não encontrada', undefined, requestId)
    );
}
