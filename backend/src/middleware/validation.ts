import { FastifyRequest, FastifyReply } from 'fastify';
import Joi from 'joi';
import { ValidationError } from '../utils/errors';

export function validateBody(schema: Joi.ObjectSchema) {
    return async (request: FastifyRequest, reply: FastifyReply) => {
        try {
            const { error, value } = schema.validate(request.body, {
                abortEarly: false,
                stripUnknown: true
            });

            if (error) {
                const validationErrors = error.details.map(detail => ({
                    field: detail.path.join('.'),
                    message: detail.message,
                    value: detail.context?.value
                }));

                throw new ValidationError('Dados de entrada inválidos', validationErrors);
            }

            // Substituir body pelos dados validados
            request.body = value;
        } catch (error) {
            if (error instanceof ValidationError) {
                reply.code(400).send({
                    success: false,
                    message: error.message,
                    errors: error.validation
                });
                return;
            }
            throw error;
        }
    };
}

export function validateParams(schema: Joi.ObjectSchema) {
    return async (request: FastifyRequest, reply: FastifyReply) => {
        try {
            const { error, value } = schema.validate(request.params, {
                abortEarly: false,
                stripUnknown: true
            });

            if (error) {
                const validationErrors = error.details.map(detail => ({
                    field: detail.path.join('.'),
                    message: detail.message,
                    value: detail.context?.value
                }));

                throw new ValidationError('Parâmetros inválidos', validationErrors);
            }

            // Substituir params pelos dados validados
            request.params = value;
        } catch (error) {
            if (error instanceof ValidationError) {
                reply.code(400).send({
                    success: false,
                    message: error.message,
                    errors: error.validation
                });
                return;
            }
            throw error;
        }
    };
}