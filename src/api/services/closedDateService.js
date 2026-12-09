import api from '../axios';

export const closedDateService = {
    getAll: async () => {
        try {
            const response = await api.get('/closeddates');
            return response.data;
        } catch (error) {
            console.error('Ошибка при получении закрытых дат:', error);
            throw error;
        }
    },

    getById: async (id) => {
        try {
            const response = await api.get(`/closeddate/${id}`);
            return response.data;
        } catch (error) {
            console.error(`Ошибка при получении закрытой даты ${id}:`, error);
            throw error;
        }
    },

    create: async (closedDateData) => {
        try {
            const response = await api.post('/closeddate', closedDateData);
            return response.data;
        } catch (error) {
            console.error('Ошибка при создании закрытой даты:', error);
            throw error;
        }
    },

    delete: async (id) => {
        try {
            const response = await api.delete(`/closeddate/${id}`);
            return response.data;
        } catch (error) {
            console.error(`Ошибка при удалении закрытой даты ${id}:`, error);
            throw error;
        }
    }
};

export default closedDateService;