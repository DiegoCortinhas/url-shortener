import Fastify from 'fastify';
import cors from '@fastify/cors';
import { Pool } from 'pg';
import dotenv from 'dotenv';

dotenv.config();

// Tipos
interface Url {
    id: number;
    original_url: string;
    short_code: string;
    created_at: Date;
    clicks: number;
}

interface CreateUrlBody {
    originalUrl: string;
    shortCode: string;
}

interface ShortCodeParams {
    shortCode: string;
}

// Configuração do PostgreSQL
const pool = new Pool({
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT || '5432'),
    database: process.env.DB_NAME || 'urlshortener',
    user: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASSWORD || 'postgres123',
});

// Criar servidor Fastify
const fastify = Fastify({
    logger: {
        transport: {
            target: 'pino-pretty',
            options: {
                colorize: true,
                translateTime: 'HH:MM:ss',
                ignore: 'pid,hostname'
            }
        }
    }
});

// Registrar CORS
fastify.register(cors, {
    origin: true,
    credentials: true
});

// Aguardar conexão com banco
async function waitForDatabase() {
    let retries = 10;
    while (retries > 0) {
        try {
            await pool.query('SELECT 1');
            fastify.log.info('✅ Conectado ao PostgreSQL');
            return;
        } catch (error) {
            retries--;
            fastify.log.warn(`Aguardando PostgreSQL... (${retries} tentativas restantes)`);
            await new Promise(resolve => setTimeout(resolve, 3000));
        }
    }
    throw new Error('Não foi possível conectar ao PostgreSQL');
}

// Rotas
fastify.get('/health', async () => {
    return { status: 'ok', timestamp: new Date().toISOString() };
});

// Criar URL encurtada
fastify.post<{ Body: CreateUrlBody }>('/api/urls', async (request, reply) => {
    const { originalUrl, shortCode } = request.body;

    // Validações básicas
    if (!originalUrl || !shortCode) {
        return reply.code(400).send({
            success: false,
            message: 'URL original e código são obrigatórios'
        });
    }

    if (shortCode.length < 3 || shortCode.length > 50) {
        return reply.code(400).send({
            success: false,
            message: 'Código deve ter entre 3 e 50 caracteres'
        });
    }

    if (!/^[a-zA-Z0-9-_]+$/.test(shortCode)) {
        return reply.code(400).send({
            success: false,
            message: 'Código pode conter apenas letras, números, hífens e underscores'
        });
    }

    try {
        // Verificar se URL é válida
        new URL(originalUrl);
    } catch {
        return reply.code(400).send({
            success: false,
            message: 'URL inválida'
        });
    }

    try {
        const result = await pool.query<Url>(
            'INSERT INTO urls (original_url, short_code) VALUES ($1, $2) RETURNING *',
            [originalUrl, shortCode]
        );

        return reply.code(201).send({
            success: true,
            data: result.rows[0],
            message: 'URL encurtada criada com sucesso!'
        });
    } catch (error: any) {
        if (error.code === '23505') {
            return reply.code(409).send({
                success: false,
                message: 'Este código já está em uso. Escolha outro.'
            });
        }

        fastify.log.error(error);
        return reply.code(500).send({
            success: false,
            message: 'Erro ao criar URL encurtada'
        });
    }
});

// Listar todas as URLs
fastify.get('/api/urls', async () => {
    try {
        const result = await pool.query<Url>(
            'SELECT * FROM urls ORDER BY created_at DESC'
        );

        return {
            success: true,
            data: result.rows
        };
    } catch (error) {
        fastify.log.error(error);
        return {
            success: false,
            message: 'Erro ao buscar URLs'
        };
    }
});

// Obter URL específica
fastify.get<{ Params: ShortCodeParams }>('/api/urls/:shortCode', async (request, reply) => {
    const { shortCode } = request.params;

    try {
        const result = await pool.query<Url>(
            'SELECT * FROM urls WHERE short_code = $1',
            [shortCode]
        );

        if (result.rows.length === 0) {
            return reply.code(404).send({
                success: false,
                message: 'URL não encontrada'
            });
        }

        return {
            success: true,
            data: result.rows[0]
        };
    } catch (error) {
        fastify.log.error(error);
        return reply.code(500).send({
            success: false,
            message: 'Erro ao buscar URL'
        });
    }
});

// Deletar URL
fastify.delete<{ Params: ShortCodeParams }>('/api/urls/:shortCode', async (request, reply) => {
    const { shortCode } = request.params;

    try {
        const result = await pool.query(
            'DELETE FROM urls WHERE short_code = $1 RETURNING *',
            [shortCode]
        );

        if (result.rowCount === 0) {
            return reply.code(404).send({
                success: false,
                message: 'URL não encontrada'
            });
        }

        return {
            success: true,
            message: 'URL deletada com sucesso'
        };
    } catch (error) {
        fastify.log.error(error);
        return reply.code(500).send({
            success: false,
            message: 'Erro ao deletar URL'
        });
    }
});

// Redirecionar URL encurtada
fastify.get<{ Params: ShortCodeParams }>('/:shortCode', async (request, reply) => {
    const { shortCode } = request.params;

    try {
        const result = await pool.query<Url>(
            'UPDATE urls SET clicks = clicks + 1 WHERE short_code = $1 RETURNING original_url',
            [shortCode]
        );

        if (result.rows.length === 0) {
            return reply.code(404).send({
                success: false,
                message: 'URL não encontrada'
            });
        }

        return reply.redirect(result.rows[0].original_url);
    } catch (error) {
        fastify.log.error(error);
        return reply.code(500).send({
            success: false,
            message: 'Erro ao redirecionar'
        });
    }
});

// Iniciar servidor
async function start() {
    try {
        await waitForDatabase();
        await fastify.listen({ port: 3001, host: '0.0.0.0' });
        fastify.log.info('🚀 Servidor rodando na porta 3001');
    } catch (error) {
        fastify.log.error(error);
        process.exit(1);
    }
}

start();