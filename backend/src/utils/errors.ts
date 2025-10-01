export class ValidationError extends Error {
    public statusCode: number;
    public validation?: any[];

    constructor(message: string, validation?: any[]) {
        super(message);
        this.name = 'ValidationError';
        this.statusCode = 400;
        this.validation = validation;
    }
}

export class NotFoundError extends Error {
    public statusCode: number;

    constructor(message: string = 'Recurso não encontrado') {
        super(message);
        this.name = 'NotFoundError';
        this.statusCode = 404;
    }
}

export class ConflictError extends Error {
    public statusCode: number;

    constructor(message: string) {
        super(message);
        this.name = 'ConflictError';
        this.statusCode = 409;
    }
}

export class DatabaseError extends Error {
    public statusCode: number;

    constructor(message: string = 'Erro interno do banco de dados') {
        super(message);
        this.name = 'DatabaseError';
        this.statusCode = 500;
    }
}