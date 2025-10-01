import { FastifyBaseLogger } from 'fastify';

export interface LoggerConfig {
    level: string;
    transport?: any;
}

export function getLoggerConfig(): LoggerConfig {
    const isDev = process.env.NODE_ENV !== 'production';

    return {
        level: isDev ? 'debug' : 'info',
        transport: isDev ? {
            target: 'pino-pretty',
            options: {
                colorize: true,
                translateTime: 'HH:MM:ss Z',
                ignore: 'pid,hostname',
                messageFormat: '{levelLabel} - {msg}',
                levelFirst: true
            }
        } : undefined
    };
}