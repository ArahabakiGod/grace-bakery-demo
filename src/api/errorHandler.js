export const ApiErrorCodes = {
    BAD_REQUEST: 'BAD_REQUEST',
    UNAUTHORIZED: 'UNAUTHORIZED',
    FORBIDDEN: 'FORBIDDEN',
    NOT_FOUND: 'NOT_FOUND',
    VALIDATION_ERROR: 'VALIDATION_ERROR',
    SERVER_ERROR: 'SERVER_ERROR',

    NETWORK_ERROR: 'NETWORK_ERROR',
    TIMEOUT: 'TIMEOUT',
    CANCELLED: 'CANCELLED',
    UNKNOWN: 'UNKNOWN',

    TOKEN_EXPIRED: 'TOKEN_EXPIRED',
    IMAGE_UPLOAD_ERROR: 'IMAGE_UPLOAD_ERROR',
    DUPLICATE_ENTRY: 'DUPLICATE_ENTRY'
};

export const getErrorName = (code) => {
    const errorNames = {
        [ApiErrorCodes.BAD_REQUEST]: 'Некорректный запрос',
        [ApiErrorCodes.UNAUTHORIZED]: 'Требуется авторизация',
        [ApiErrorCodes.FORBIDDEN]: 'Доступ запрещен',
        [ApiErrorCodes.NOT_FOUND]: 'Ресурс не найден',
        [ApiErrorCodes.VALIDATION_ERROR]: 'Ошибка валидации',
        [ApiErrorCodes.SERVER_ERROR]: 'Ошибка сервера',
        [ApiErrorCodes.NETWORK_ERROR]: 'Сетевая ошибка',
        [ApiErrorCodes.TIMEOUT]: 'Превышено время ожидания',
        [ApiErrorCodes.CANCELLED]: 'Запрос отменен',
        [ApiErrorCodes.TOKEN_EXPIRED]: 'Срок действия токена истек',
        [ApiErrorCodes.IMAGE_UPLOAD_ERROR]: 'Ошибка загрузки изображения',
        [ApiErrorCodes.DUPLICATE_ENTRY]: 'Дубликат записи',
        [ApiErrorCodes.UNKNOWN]: 'Неизвестная ошибка'
    };

    return errorNames[code] || 'Неизвестная ошибка';
};

export const determineErrorCode = (error) => {
    if (error.response) {
        if (error.response.data && error.response.data.code) {
            return error.response.data.code;
        }

        switch (error.response.status) {
            case 400:
                const errorData = error.response.data;
                if (errorData && (errorData.validationErrors || errorData.errors)) {
                    return ApiErrorCodes.VALIDATION_ERROR;
                }
                if (errorData && errorData.message &&
                    (errorData.message.includes('duplicate') ||
                        errorData.message.includes('already exists'))) {
                    return ApiErrorCodes.DUPLICATE_ENTRY;
                }
                return ApiErrorCodes.BAD_REQUEST;
            case 401:
                if (error.response.data &&
                    error.response.data.message &&
                    error.response.data.message.toLowerCase().includes('expired')) {
                    return ApiErrorCodes.TOKEN_EXPIRED;
                }
                return ApiErrorCodes.UNAUTHORIZED;
            case 403:
                return ApiErrorCodes.FORBIDDEN;
            case 404:
                return ApiErrorCodes.NOT_FOUND;
            case 500:
            case 502:
            case 503:
            case 504:
                return ApiErrorCodes.SERVER_ERROR;
            default:
                return ApiErrorCodes.UNKNOWN;
        }
    } else if (error.request) {
        if (error.code === 'ECONNABORTED') {
            return ApiErrorCodes.TIMEOUT;
        }
        return ApiErrorCodes.NETWORK_ERROR;
    } else if (error.message && error.message.toLowerCase().includes('cancel')) {
        return ApiErrorCodes.CANCELLED;
    }

    return ApiErrorCodes.UNKNOWN;
};

export const getErrorMessage = (error) => {
    const code = determineErrorCode(error);

    let message = getErrorName(code);

    if (error.response && error.response.data) {
        const errorData = error.response.data;

        if (errorData.message) {
            message = errorData.message;
        }

        if (code === ApiErrorCodes.VALIDATION_ERROR) {
            const validationErrors = errorData.validationErrors || errorData.errors;
            if (validationErrors) {
                if (Array.isArray(validationErrors)) {
                    message = validationErrors.map(err => err.message || err).join('; ');
                } else if (typeof validationErrors === 'object') {
                    const errorMessages = [];
                    for (const field in validationErrors) {
                        const fieldError = validationErrors[field];
                        const fieldMessage = Array.isArray(fieldError)
                            ? fieldError.join(', ')
                            : fieldError;
                        errorMessages.push(`${field}: ${fieldMessage}`);
                    }
                    message = errorMessages.join('; ');
                }
            }
        }
    }

    return {
        code,
        message
    };
};

export const handleApiError = (error, setErrorCallback, defaultMessage = 'Произошла ошибка') => {
    console.error('API Error:', error);

    const errorInfo = getErrorMessage(error);
    setErrorCallback(errorInfo.message || defaultMessage);

    return errorInfo;
};

export default {
    ApiErrorCodes,
    getErrorName,
    determineErrorCode,
    getErrorMessage,
    handleApiError
};