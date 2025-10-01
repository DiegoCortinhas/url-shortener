export interface ApiResponse<T = any> {
    success: boolean;
    data?: T;
    message?: string;
    errors?: any[];
    meta?: {
        timestamp: string;
        requestId?: string;
        version: string;
    };
}

export function successResponse<T>(
    data?: T,
    message?: string,
    requestId?: string
): ApiResponse<T> {
    return {
        success: true,
        data,
        message,
        meta: {
            timestamp: new Date().toISOString(),
            requestId,
            version: process.env.npm_package_version || '1.0.0'
        }
    };
}

export function errorResponse(
    message: string,
    errors?: any[],
    requestId?: string
): ApiResponse {
    return {
        success: false,
        message,
        errors,
        meta: {
            timestamp: new Date().toISOString(),
            requestId,
            version: process.env.npm_package_version || '1.0.0'
        }
    };
}