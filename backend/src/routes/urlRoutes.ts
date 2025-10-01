import { FastifyInstance, RouteShorthandOptions } from 'fastify';
import { UrlController } from '../controllers/urlController';

const urlController = new UrlController();

// Schemas para validação e documentação
const createUrlSchema = {
    body: {
        type: 'object',
        required: ['originalUrl', 'shortCode'],
        properties: {
            originalUrl: {
                type: 'string',
                format: 'uri',
                description: 'URL original para ser encurtada'
            },
            shortCode: {
                type: 'string',
                minLength: 3,
                maxLength: 50,
                pattern: '^[a-zA-Z0-9-]+,
        description: 'Código personalizado para a URL encurtada'
            }
        }
    },
    response: {
        201: {
            type: 'object',
            properties: {
                success: { type: 'boolean' },
                data: {
                    type: 'object',
                    properties: {
                        id: { type: 'integer' },
                        original_url: { type: 'string' },
                        short_code: { type: 'string' },
                        created_at: { type: 'string' },
                        accessed_count: { type: 'integer' }
                    }
                },
                message: { type: 'string' }
            }
        },
        400: {
            type: 'object',
            properties: {
                success: { type: 'boolean' },
                message: { type: 'string' }
            }
        }
    }
};

const shortCodeParamsSchema = {
    params: {
        type: 'object',
        required: ['shortCode'],
        properties: {
            shortCode: {
                type: 'string',
                description: 'Código da URL encurtada'
            }
        }
    }
};

const getAllUrlsSchema = {
    response: {
        200: {
            type: 'object',
            properties: {
                success: { type: 'boolean' },
                data: {
                    type: 'array',
                    items: {
                        type: 'object',
                        properties: {
                            id: { type: 'integer' },
                            original_url: { type: 'string' },
                            short_code: { type: 'string' },
                            created_at: { type: 'string' },
                            accessed_count: { type: 'integer' }
                        }
                    }
                }
            }
        }
    }
};

async function urlRoutes(fastify: FastifyInstance) {
    // Registrar plugin de rate limiting apenas para criação de URLs
    await fastify.register(import('@fastify/rate-limit'), {
        max: 10, // máximo 10 requests
        timeWindow: '1 minute' // por minuto
    });

    // Criar nova URL encurtada
    fastify.post('/urls', {
        schema: createUrlSchema,
        rateLimit: {
            max: 5,
            timeWindow: '1 minute'
        }
    }, urlController.createUrl);

    // Listar todas as URLs
    fastify.get('/urls', {
        schema: getAllUrlsSchema,
        rateLimit: {
            max: 20,
            timeWindow: '1 minute'
        }
    }, urlController.getAllUrls);

    // Obter informações de uma URL específica
    fastify.get('/urls/:shortCode', {
        schema: {
            ...shortCodeParamsSchema,
            response: {
                200: {
                    type: 'object',
                    properties: {
                        success: { type: 'boolean' },
                        data: {
                            type: 'object',
                            properties: {
                                id: { type: 'integer' },
                                original_url: { type: 'string' },
                                short_code: { type: 'string' },
                                created_at: { type: 'string' },
                                accessed_count: { type: 'integer' }
                            }
                        }
                    }
                },
                404: {
                    type: 'object',
                    properties: {
                        success: { type: 'boolean' },
                        message: { type: 'string' }
                    }
                }
            }
        }
    }, urlController.getUrl);

    // Deletar URL
    fastify.delete('/urls/:shortCode', {
        schema: {
            ...shortCodeParamsSchema,
            response: {
                200: {
                    type: 'object',
                    properties: {
                        success: { type: 'boolean' },
                        message: { type: 'string' }
                    }
                },
                404: {
                    type: 'object',
                    properties: {
                        success: { type: 'boolean' },
                        message: { type: 'string' }
                    }
                }
            }
        }
    }, urlController.deleteUrl);

    // Redirecionar para URL original (sem rate limit para não impactar usuários finais)
    fastify.get('/:shortCode', {
        schema: {
            ...shortCodeParamsSchema,
            response: {
                302: {
                    type: 'object',
                    description: 'Redirecionamento para URL original'
                },
                404: {
                    type: 'object',
                    properties: {
                        success: { type: 'boolean' },
                        message: { type: 'string' }
                    }
                }
            }
        }
    }, urlController.redirectUrl);
}

export default urlRoutes;