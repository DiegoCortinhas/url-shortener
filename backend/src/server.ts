// src/server.ts
import Fastify, { FastifyInstance } from 'fastify';
import dotenv from 'dotenv';
import urlRoutes from './routes/urlRoutes';
import { waitForDatabase } from './database/connection';

dotenv.config();

const PORT = parseInt(process.env.PORT || '3001');
const HOST = process.env.HOST || '0.0.0.0';

// Criar instância do Fastify
const fastify: FastifyInstance = Fastify({
    logger: {
        level: process.env.NODE_ENV === 'production' ? 'info' : 'debug',
        transport: process.env.NODE_ENV !== 'production' ? {
            target: 'pino-pretty',
            options: {
                colorize: true,
                translateTime: 'HH:MM:ss Z',
                ignore: 'pid,hostname'
            }
        } : undefined
    },
    trustProxy: true,
    bodyLimit: 10 * 1024 * 1024, // 10MB
});

// Registrar plugins
async function registerPlugins() {
    try {
        // Swagger para documentação da API
        await fastify.register(import('@fastify/swagger'), {
            swagger: {
                info: {
                    title: 'URL Shortener API',
                    description: 'API para encurtar URLs com códigos personalizados',
                    version: '1.0.0'
                },
                host: `localhost:${PORT}`,
                schemes: ['http'],
                consumes: ['application/json'],
                produces: ['application/json'],
                tags: [
                    { name: 'urls', description: 'Operações com URLs' },
                    { name: 'health', description: 'Health check' }
                ]
            }
        });

        // Swagger UI
        await fastify.register(import('@fastify/swagger-ui'), {
            routePrefix: '/docs',
            uiConfig: {
                docExpansion: 'full',
                deepLinking: false
            },
            staticCSP: true,
            transformStaticCSP: (header) => header,
            transformSpecification: (swaggerObject) => {
                return swaggerObject;
            },
            transformSpecificationClone: true
        });

        // CORS
        await fastify.register(import('@fastify/cors'), {
            origin: (origin, callback) => {
                const hostname = new URL(origin || 'http://localhost:3000').hostname;
                // Permitir localhost e domínios configurados
                if (hostname === 'localhost' || hostname === '127.0.0.1' ||
                    origin === process.env.FRONTEND_URL) {
                    callback(null, true);
                    return;
                }
                callback(new Error('Not allowed by CORS'), false);
            },
            credentials: true,
            methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS']
        });

        // Helmet para segurança
        await fastify.register(import('@fastify/helmet'), {
            contentSecurityPolicy: {
                directives: {
                    defaultSrc: ["'self'"],
                    styleSrc: ["'self'", "'unsafe-inline'"],
                    scriptSrc: ["'self'", "'unsafe-inline'"],
                    imgSrc: ["'self'", "data:", "https:"]
                }
            }
        });

    } catch (error) {
        fastify.log.error('Erro ao registrar plugins:', error);
        throw error;
    }
}

// Registrar rotas
async function registerRoutes() {
    try {
        // Registrar rotas da API com prefixo
        await fastify.register(urlRoutes, { prefix: '/api' });

        // Registrar rotas de redirecionamento sem prefixo
        await fastify.register(urlRoutes);

        // Health check melhorado
        fastify.get('/health', {
            schema: {
                tags: ['health'],
                description: 'Health check endpoint',
                response: {
                    200: {
                        type: 'object',
                        properties: {
                            status: { type: 'string' },
                            timestamp: { type: 'string' },
                            service: { type: 'string' },
                            version: { type: 'string' },
                            environment: { type: 'string' },
                            database: { type: 'string' },
                            uptime: { type: 'number' }
                        }
                    },
                    503: {
                        type: 'object',
                        properties: {
                            status: { type: 'string' },
                            timestamp: { type: 'string' },
                            service: { type: 'string' },
                            database: { type: 'string' },
                            error: { type: 'string' }
                        }
                    }
                }
            }
        }, async (request, reply) => {
            try {
                // Verificar conexão com banco
                const { pool } = await import('./database/connection');
                await pool.query('SELECT 1');

                reply.send({
                    status: 'OK',
                    timestamp: new Date().toISOString(),
                    service: 'URL Shortener API',
                    version: process.env.npm_package_version || '1.0.0',
                    environment: process.env.NODE_ENV || 'development',
                    database: 'connected',
                    uptime: process.uptime()
                });
            } catch (error) {
                reply.code(503).send({
                    status: 'ERROR',
                    timestamp: new Date().toISOString(),
                    service: 'URL Shortener API',
                    database: 'disconnected',
                    error: error instanceof Error ? error.message : 'Unknown error'
                });
            }
        });

    } catch (error) {
        fastify.log.error('Erro ao registrar rotas:', error);
        throw error;
    }
}

// Handler de erro global
fastify.setErrorHandler(async (error, request, reply) => {
    fastify.log.error(error);

    // Erro de validação
    if (error.validation) {
        reply.code(400).send({
            success: false,
            message: 'Dados inválidos',
            errors: error.validation
        });
        return;
    }

    // Rate limit
    if (error.statusCode === 429) {
        reply.code(429).send({
            success: false,
            message: 'Muitas requisições. Tente novamente em alguns instantes.'
        });
        return;
    }

    // Erro genérico
    reply.code(error.statusCode || 500).send({
        success: false,
        message: error.message || 'Erro interno do servidor'
    });
});

// Handler para rotas não encontradas
fastify.setNotFoundHandler(async (request, reply) => {
    reply.code(404).send({
        success: false,
        message: 'Rota não encontrada'
    });
});

// Inicialização do servidor
async function startServer() {
    try {
        // Aguardar conexão com banco de dados
        fastify.log.info('🔄 Aguardando conexão com PostgreSQL...');
        await waitForDatabase();

        // Registrar plugins
        fastify.log.info('🔌 Registrando plugins...');
        await registerPlugins();

        // Registrar rotas
        fastify.log.info('🛣️  Registrando rotas...');
        await registerRoutes();

        // Iniciar servidor
        await fastify.listen({ port: PORT, host: HOST });

        fastify.log.info('🚀 Servidor Fastify iniciado com sucesso!');
        fastify.log.info(`📊 Health check: http://localhost:${PORT}/health`);
        fastify.log.info(`🔗 API Base: http://localhost:${PORT}/api`);
        fastify.log.info(`📚 Documentação: http://localhost:${PORT}/docs`);
        fastify.log.info(`🐳 Ambiente: ${process.env.NODE_ENV || 'development'}`);

    } catch (error) {
        fastify.log.error('❌ Erro ao iniciar servidor:', error);
        process.exit(1);
    }
}

// Graceful shutdown
async function gracefulShutdown(signal: string) {
    fastify.log.info(`📡 Recebido ${signal}, encerrando servidor graciosamente...`);

    try {
        await fastify.close();
        fastify.log.info('✅ Servidor Fastify encerrado com sucesso');
        process.exit(0);
    } catch (error) {
        fastify.log.error('❌ Erro ao encerrar servidor:', error);
        process.exit(1);
    }
}

// Listeners de sinais
process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
process.on('SIGINT', () => gracefulShutdown('SIGINT'));

// Tratamento de erros não capturados
process.on('unhandledRejection', (reason, promise) => {
    fastify.log.error('🚨 Unhandled Rejection at:', promise, 'reason:', reason);
});

process.on('uncaughtException', (error) => {
    fastify.log.error('🚨 Uncaught Exception:', error);
    process.exit(1);
});

// Iniciar servidor
startServer(); 