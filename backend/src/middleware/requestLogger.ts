import { FastifyRequest, FastifyReply } from 'fastify';
import { MetricsCollector } from '../utils/metrics';

export async function requestLoggerMiddleware(
    request: FastifyRequest,
    reply: FastifyReply
) {
    const startTime = Date.now();

    // Incrementar contador de requisições
    MetricsCollector.incrementRequest();

    // Adicionar ID único à requisição
    const requestId = `req_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    request.headers['x-request-id'] = requestId;

    // Log da requisição
    request.log.info({
        requestId,
        method: request.method,
        url: request.url,
        userAgent: request.headers['user-agent'],
        ip: request.ip
    }, 'Incoming request');

    // Hook para depois da resposta
    reply.raw.on('finish', () => {
        const duration = Date.now() - startTime;

        // Adicionar tempo de resposta às métricas
        MetricsCollector.addResponseTime(duration);

        // Incrementar contador de erros se necessário
        if (reply.statusCode >= 400) {
            MetricsCollector.incrementError();
        }

        // Log da resposta
        request.log.info({
            requestId,
            method: request.method,
            url: request.url,
            statusCode: reply.statusCode,
            duration: `${duration}ms`
        }, 'Request completed');
    });
}