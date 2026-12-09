import axios from 'axios';

export const ApiErrors = {
    UNAUTHORIZED: 'UNAUTHORIZED',
    FORBIDDEN: 'FORBIDDEN',
    NOT_FOUND: 'NOT_FOUND',
    SERVER_ERROR: 'SERVER_ERROR',
    NETWORK_ERROR: 'NETWORK_ERROR',
    TIMEOUT: 'TIMEOUT',
    UNKNOWN: 'UNKNOWN'
};

const getErrorMessage = (error) => {
    if (error.response) {
        switch (error.response.status) {
            case 400:
                return {
                    code: error.response.data?.code || ApiErrors.BAD_REQUEST,
                    message: error.response.data?.message || 'Некорректный запрос'
                };
            case 401:
                return {
                    code: ApiErrors.UNAUTHORIZED,
                    message: 'Необходима авторизация'
                };
            case 403:
                return {
                    code: ApiErrors.FORBIDDEN,
                    message: 'Доступ запрещен'
                };
            case 404:
                return {
                    code: ApiErrors.NOT_FOUND,
                    message: 'Ресурс не найден'
                };
            case 500:
                return {
                    code: ApiErrors.SERVER_ERROR,
                    message: 'Ошибка сервера'
                };
            default:
                return {
                    code: ApiErrors.UNKNOWN,
                    message: error.response.data?.message || 'Произошла ошибка'
                };
        }
    } else if (error.request) {
        if (error.code === 'ECONNABORTED') {
            return {
                code: ApiErrors.TIMEOUT,
                message: 'Превышено время ожидания запроса'
            };
        }
        return {
            code: ApiErrors.NETWORK_ERROR,
            message: 'Сетевая ошибка, проверьте подключение к интернету'
        };
    } else {
        return {
            code: ApiErrors.UNKNOWN,
            message: error.message || 'Произошла неизвестная ошибка'
        };
    }
};

const api = axios.create({
    baseURL: '/api', //setupProxy.js
    timeout: 30000,
    headers: {
        'Content-Type': 'application/json',
    }
});

api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('token');
        if (token) {
            config.headers['Authorization'] = `Bearer ${token}`;
        }

        if (config.method === 'get') {
            config.params = {
                ...config.params,
                _t: Date.now()
            };
        }

        if (config.data instanceof FormData) {
            delete config.headers['Content-Type'];
        }


        return config;
    },
    (error) => {
        console.error('Ошибка при формировании запроса:', error);
        return Promise.reject(error);
    }
);

api.interceptors.response.use(
    (response) => response,
    async (error) => {
        const originalRequest = error.config;

        if (error.response?.status === 401 && !originalRequest._retry) {
            originalRequest._retry = true;

            try {
                localStorage.removeItem('token');
                localStorage.removeItem('user');

                window.location.href = '/login?session=expired';

                return Promise.reject(error);
            } catch (authError) {
                console.error('Ошибка при обработке истёкшей сессии:', authError);

                localStorage.removeItem('token');
                localStorage.removeItem('user');
                window.location.href = '/login';

                return Promise.reject(authError);
            }
        }

        const errorInfo = getErrorMessage(error);

        if (error.response) {
            console.error(`API Error ${error.response.status} (${errorInfo.code}):`, error.response.data);
        } else if (error.request) {
            console.error(`Network Error (${errorInfo.code}):`, error.request);
        } else {
            console.error(`Request Error (${errorInfo.code}):`, error.message);
        }

        error.apiError = errorInfo;

        return Promise.reject(error);
    }
);

export default api;