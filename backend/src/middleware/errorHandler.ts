import { FastifyRequest, FastifyReply, FastifyError } from 'fastify';
import { ValidationError, NotFoundError, ConflictError, DatabaseError } from '../utils/errors';
import { errorResponse } from '../utils/response';

export async function errorHandler(
    error: FastifyError,
    request: FastifyRequest,
    reply: FastifyReply
) {
    const requestId = request.headers['x-request-id'] as string;

    // Log do erro
    request.log.error({
        requestId,
        error: {
            name: error.name,
            message: error.message,
            stack: error.stack,
            statusCode: error.statusCode
        }
    }, 'Request error');

    // Rate Limit Error
    if (error.statusCode === 429) {
        return reply.code(429).send(
            errorResponse('Rate limit excedido. Tente novamente em alguns instantes.', undefined, requestId)
        );
    }

    // Validation Error (Fastify schema validation)
    if (error.validation) {
        return reply.code(400).send(
            errorResponse('Dados de entrada inválidos', error.validation, requestId)
        );
    }

    // Custom Validation Error
    if (error instanceof ValidationError) {
        return reply.code(400).send(
            errorResponse(error.message, error.validation, requestId)
        );
    }

    // Not Found Error
    if (error instanceof NotFoundError) {
        return reply.code(404).send(
            errorResponse(error.message, undefined, requestId)
        );
    }

    // Conflict Error
    if (error instanceof ConflictError) {
        return reply.code(409).send(
            errorResponse(error.message, undefined, requestId)
        );
    }

    // Database Error
    if (error instanceof DatabaseError) {
        return reply.code(500).send(
            errorResponse('Erro interno do servidor', undefined, requestId)
        );
    }

    // PostgreSQL Errors
    if (error.message?.includes('ECONNREFUSED')) {
        return reply.code(503).send(
            errorResponse('Serviço temporariamente indisponível', undefined, requestId)
        );
    }

    // Generic Error
    const statusCode = error.statusCode || 500;
    const message = statusCode === 500
        ? 'Erro interno do servidor'
        : error.message;

    return reply.code(statusCode).send(
        errorResponse(message, undefined, requestId)
    );
}
