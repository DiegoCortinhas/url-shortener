import { FastifyRequest, FastifyReply } from 'fastify';
import { UrlService } from '../services/urlService';
import { validateUrl, validateShortCode } from '../validators/urlValidator';
import { ApiResponse, CreateUrlRequest } from '../types';

// Interfaces para tipagem das rotas
interface CreateUrlBody {
    originalUrl: string;
    shortCode: string;
}

interface ShortCodeParams {
    shortCode: string;
}

export class UrlController {
    private urlService: UrlService;

    constructor() {
        this.urlService = new UrlService();
    }

    createUrl = async (
        request: FastifyRequest<{ Body: CreateUrlBody }>,
        reply: FastifyReply
    ): Promise<void> => {
        try {
            const { originalUrl, shortCode } = request.body;

            // Validações
            const urlValidation = validateUrl(originalUrl);
            if (!urlValidation.isValid) {
                reply.code(400).send({
                    success: false,
                    message: urlValidation.message
                } as ApiResponse);
                return;
            }

            const codeValidation = validateShortCode(shortCode);
            if (!codeValidation.isValid) {
                reply.code(400).send({
                    success: false,
                    message: codeValidation.message
                } as ApiResponse);
                return;
            }

            const url = await this.urlService.createUrl({ originalUrl, shortCode });

            reply.code(201).send({
                success: true,
                data: url,
                message: 'URL encurtada criada com sucesso!'
            } as ApiResponse);

        } catch (error: any) {
            reply.code(400).send({
                success: false,
                message: error.message
            } as ApiResponse);
        }
    };

    redirectUrl = async (
        request: FastifyRequest<{ Params: ShortCodeParams }>,
        reply: FastifyReply
    ): Promise<void> => {
        try {
            const { shortCode } = request.params;

            const url = await this.urlService.getUrlByShortCode(shortCode);

            if (!url) {
                reply.code(404).send({
                    success: false,
                    message: 'URL não encontrada'
                } as ApiResponse);
                return;
            }

            // Incrementa contador de acesso
            await this.urlService.incrementAccessCount(shortCode);

            // Redireciona para a URL original
            reply.redirect(url.original_url);

        } catch (error: any) {
            reply.code(500).send({
                success: false,
                message: 'Erro interno do servidor'
            } as ApiResponse);
        }
    };

    getUrl = async (
        request: FastifyRequest<{ Params: ShortCodeParams }>,
        reply: FastifyReply
    ): Promise<void> => {
        try {
            const { shortCode } = request.params;

            const url = await this.urlService.getUrlByShortCode(shortCode);

            if (!url) {
                reply.code(404).send({
                    success: false,
                    message: 'URL não encontrada'
                } as ApiResponse);
                return;
            }

            reply.send({
                success: true,
                data: url
            } as ApiResponse);

        } catch (error: any) {
            reply.code(500).send({
                success: false,
                message: 'Erro interno do servidor'
            } as ApiResponse);
        }
    };

    getAllUrls = async (
        request: FastifyRequest,
        reply: FastifyReply
    ): Promise<void> => {
        try {
            const urls = await this.urlService.getAllUrls();

            reply.send({
                success: true,
                data: urls
            } as ApiResponse);

        } catch (error: any) {
            reply.code(500).send({
                success: false,
                message: 'Erro interno do servidor'
            } as ApiResponse);
        }
    };

    deleteUrl = async (
        request: FastifyRequest<{ Params: ShortCodeParams }>,
        reply: FastifyReply
    ): Promise<void> => {
        try {
            const { shortCode } = request.params;

            const deleted = await this.urlService.deleteUrl(shortCode);

            if (!deleted) {
                reply.code(404).send({
                    success: false,
                    message: 'URL não encontrada'
                } as ApiResponse);
                return;
            }

            reply.send({
                success: true,
                message: 'URL deletada com sucesso'
            } as ApiResponse);

        } catch (error: any) {
            reply.code(500).send({
                success: false,
                message: 'Erro interno do servidor'
            } as ApiResponse);
        }
    };
}