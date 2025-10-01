import Joi from 'joi';

export const createUrlSchema = Joi.object({
    originalUrl: Joi.string()
        .uri({ scheme: ['http', 'https'] })
        .required()
        .messages({
            'string.uri': 'URL deve ser válida e começar com http:// ou https://',
            'any.required': 'URL original é obrigatória'
        }),

    shortCode: Joi.string()
        .min(3)
        .max(50)
        .pattern(/^[a-zA-Z0-9-]+$/)
        .required()
        .messages({
            'string.min': 'Código deve ter pelo menos 3 caracteres',
            'string.max': 'Código deve ter no máximo 50 caracteres',
            'string.pattern.base': 'Código pode conter apenas letras, números e hífens',
            'any.required': 'Código encurtado é obrigatório'
        })
});

export const shortCodeParamSchema = Joi.object({
    shortCode: Joi.string()
        .min(3)
        .max(50)
        .pattern(/^[a-zA-Z0-9-]+$/)
        .required()
        .messages({
            'string.pattern.base': 'Código inválido'
        })
});