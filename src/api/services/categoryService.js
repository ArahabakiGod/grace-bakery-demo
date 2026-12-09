import api from '../axios';

export const categoryService = {
    getAll: async () => {
        try {
            const response = await api.get('/categories');
            return response.data;
        } catch (error) {
            console.error('Error fetching categories:', error);
            throw error;
        }
    },

    getBySection: async (sectionId, isActive = true) => {
        try {
            const response = await api.get(`/categories/section/${sectionId}/isactive/${isActive}`);
            return response.data;
        } catch (error) {
            console.error(`Error fetching categories for section ${sectionId}:`, error);
            throw error;
        }
    },

    getById: async (id) => {
        try {
            const response = await api.get(`/category/${id}`);
            return response.data;
        } catch (error) {
            console.error(`Error fetching category ${id}:`, error);
            throw error;
        }
    },

    create: async (categoryData) => {
        try {
            const response = await api.post('/category', categoryData);
            return response.data;
        } catch (error) {
            console.error('Error creating category:', error);
            throw error;
        }
    },

    update: async (id, categoryData) => {
        try {
            const response = await api.put(`/category/${id}`, categoryData);
            return response.data;
        } catch (error) {
            console.error(`Error updating category ${id}:`, error);
            throw error;
        }
    },

    delete: async (id) => {
        try {
            const response = await api.delete(`/category/${id}`);
            return response.data;
        } catch (error) {
            console.error(`Error deleting category ${id}:`, error);
            throw error;
        }
    }
};

export default categoryService;