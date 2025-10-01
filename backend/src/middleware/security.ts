import { FastifyRequest, FastifyReply } from 'fastify';

export async function securityHeaders(
    request: FastifyRequest,
    reply: FastifyReply
) {
    // Headers de segurança adicionais
    reply.header('X-Request-ID', request.headers['x-request-id']);
    reply.header('X-API-Version', process.env.npm_package_version || '1.0.0');

    // Remove headers que expõem informações do servidor
    reply.removeHeader('x-powered-by');
    reply.removeHeader('server');
}