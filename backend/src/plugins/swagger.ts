import { FastifyInstance } from 'fastify';
import fp from 'fastify-plugin';

export default fp(async function (fastify: FastifyInstance) {
    await fastify.register(import('@fastify/swagger'), {
        swagger: {
            info: {
                title: 'URL Shortener API',
                description: 'API REST para encurtamento de URLs com códigos personalizados',
                version: '1.0.0',
                contact: {
                    name: 'URL Shortener Team',
                    email: 'support@urlshortener.com'
                }
            },
            host: process.env.NODE_ENV === 'production' ? 'api.urlshortener.com' : `localhost:${process.env.PORT || 3001}`,
            schemes: process.env.NODE_ENV === 'production' ? ['https'] : ['http'],
            consumes: ['application/json'],
            produces: ['application/json'],
            tags: [
                {
                    name: 'URLs',
                    description: 'Operações CRUD para URLs encurtadas'
                },
                {
                    name: 'Health',
                    description: 'Endpoints de monitoramento e saúde'
                },
                {
                    name: 'Redirect',
                    description: 'Redirecionamento de URLs encurtadas'
                }
            ],
            definitions: {
                Url: {
                    type: 'object',
                    properties: {
                        id: { type: 'integer', description: 'ID único da URL' },
                        original_url: { type: 'string', format: 'uri', description: 'URL original' },
                        short_code: { type: 'string', description: 'Código único da URL encurtada' },
                        created_at: { type: 'string', format: 'date-time', description: 'Data de criação' },
                        accessed_count: { type: 'integer', description: 'Número de acessos' },
                        last_accessed: { type: 'string', format: 'date-time', description: 'Último acesso' }
                    }
                },
                ApiResponse: {
                    type: 'object',
                    properties: {
                        success: { type: 'boolean', description: 'Status da operação' },
                        message: { type: 'string', description: 'Mensagem descritiva' },
                        data: { description: 'Dados retornados' }
                    }
                },
                Error: {
                    type: 'object',
                    properties: {
                        success: { type: 'boolean', example: false },
                        message: { type: 'string', description: 'Descrição do erro' },
                        errors: { type: 'array', items: { type: 'object' } }
                    }
                }
            }
        }
    });

    await fastify.register(import('@fastify/swagger-ui'), {
        routePrefix: '/docs',
        uiConfig: {
            docExpansion: 'list',
            deepLinking: false,
            defaultModelRendering: 'example'
        },
        staticCSP: true,
        transformStaticCSP: (header) => header,
        transformSpecification: (swaggerObject) => {
            return swaggerObject;
        },
        transformSpecificationClone: true
    });
});