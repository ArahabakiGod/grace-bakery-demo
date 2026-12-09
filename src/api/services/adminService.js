import api from '../axios';

export const adminService = {
    getSections: async (isActive = null) => {
        try {
            const url = isActive !== null
                ? `/sections/isactive/${isActive}`
                : '/sections';

            const response = await api.get(url);
            return response.data;
        } catch (error) {
            console.error('Ошибка при получении разделов:', error);
            throw error;
        }
    },

    getSectionById: async (id) => {
        try {
            const response = await api.get(`/section/${id}`);
            return response.data;
        } catch (error) {
            console.error(`Ошибка при получении раздела с id ${id}:`, error);
            throw error;
        }
    },

    createSection: async (sectionData) => {
        try {
            const response = await api.post('/section', sectionData);
            return response.data;
        } catch (error) {
            console.error('Ошибка при создании раздела:', error);
            throw error;
        }
    },

    updateSection: async (id, sectionData) => {
        try {
            const response = await api.put(`/section/${id}`, sectionData);
            return response.data;
        } catch (error) {
            console.error(`Ошибка при обновлении раздела с id ${id}:`, error);
            throw error;
        }
    },

    toggleSectionActive: async (id, isActive) => {
        try {
            const response = await api.patch(`/section/${id}/isactive/${isActive}`);
            return response.data;
        } catch (error) {
            console.error(`Ошибка при изменении статуса раздела с id ${id}:`, error);
            throw error;
        }
    },

    getCategoriesBySection: async (sectionId, isActive = null) => {
        try {
            const url = isActive !== null
                ? `/categories/section/${sectionId}/isactive/${isActive}`
                : `/categories/section/${sectionId}`;

            const response = await api.get(url);
            return response.data;
        } catch (error) {
            console.error(`Ошибка при получении категорий для раздела ${sectionId}:`, error);
            throw error;
        }
    },

    getCategories: async (isActive = null) => {
        try {
            const url = isActive !== null
                ? `/categories/isactive/${isActive}`
                : '/categories';

            const response = await api.get(url);
            return response.data;
        } catch (error) {
            console.error('Ошибка при получении категорий:', error);
            throw error;
        }
    },

    getCategoryById: async (id) => {
        try {
            const response = await api.get(`/category/${id}`);
            return response.data;
        } catch (error) {
            console.error(`Ошибка при получении категории с id ${id}:`, error);
            throw error;
        }
    },

    createCategory: async (categoryData) => {
        try {
            const response = await api.post('/category', categoryData);
            return response.data;
        } catch (error) {
            console.error('Ошибка при создании категории:', error);
            throw error;
        }
    },

    updateCategory: async (id, categoryData) => {
        try {
            const response = await api.put(`/category/${id}`, categoryData);
            return response.data;
        } catch (error) {
            console.error(`Ошибка при обновлении категории с id ${id}:`, error);
            throw error;
        }
    },

    toggleCategoryActive: async (id, isActive) => {
        try {
            const response = await api.patch(`/category/${id}/isactive/${isActive}`);
            return response.data;
        } catch (error) {
            console.error(`Ошибка при изменении статуса категории с id ${id}:`, error);
            throw error;
        }
    },

    getSizes: async () => {
        try {
            const response = await api.get('/sizes');
            return response.data;
        } catch (error) {
            console.error('Ошибка при получении размеров:', error);
            throw error;
        }
    },

    getSizeById: async (id) => {
        try {
            const response = await api.get(`/size/${id}`);
            return response.data;
        } catch (error) {
            console.error(`Ошибка при получении размера с id ${id}:`, error);
            throw error;
        }
    },

    createSize: async (sizeData) => {
        try {
            const response = await api.post('/size', sizeData);
            return response.data;
        } catch (error) {
            console.error('Ошибка при создании размера:', error);
            throw error;
        }
    },

    updateSize: async (id, sizeData) => {
        try {
            const response = await api.put(`/size/${id}`, sizeData);
            return response.data;
        } catch (error) {
            console.error(`Ошибка при обновлении размера с id ${id}:`, error);
            throw error;
        }
    },

    getOptions: async () => {
        try {
            const response = await api.get('/options');
            return response.data;
        } catch (error) {
            console.error('Ошибка при получении опций:', error);
            throw error;
        }
    },

    getOptionById: async (id) => {
        try {
            const response = await api.get(`/option/${id}`);
            return response.data;
        } catch (error) {
            console.error(`Ошибка при получении опции с id ${id}:`, error);
            throw error;
        }
    },

    createOption: async (optionData) => {
        try {
            const response = await api.post('/option', optionData);
            return response.data;
        } catch (error) {
            console.error('Ошибка при создании опции:', error);
            throw error;
        }
    },

    updateOption: async (id, optionData) => {
        try {
            const response = await api.put(`/option/${id}`, optionData);
            return response.data;
        } catch (error) {
            console.error(`Ошибка при обновлении опции с id ${id}:`, error);
            throw error;
        }
    },

    toggleOptionActive: async (id, isActive) => {
        try {
            const response = await api.patch(`/option/${id}/isactive/${isActive}`);
            return response.data;
        } catch (error) {
            console.error(`Ошибка при изменении статуса опции с id ${id}:`, error);
            throw error;
        }
    },

    getFilters: async () => {
        try {
            const response = await api.get('/filters');
            return response.data;
        } catch (error) {
            console.error('Ошибка при получении фильтров:', error);
            throw error;
        }
    },

    getFilterById: async (id) => {
        try {
            const response = await api.get(`/filter/${id}`);
            return response.data;
        } catch (error) {
            console.error(`Ошибка при получении фильтра с id ${id}:`, error);
            throw error;
        }
    },

    createFilter: async (filterData) => {
        try {
            const response = await api.post('/filter', filterData);
            return response.data;
        } catch (error) {
            console.error('Ошибка при создании фильтра:', error);
            throw error;
        }
    },

    updateFilter: async (id, filterData) => {
        try {
            const response = await api.put(`/filter/${id}`, filterData);
            return response.data;
        } catch (error) {
            console.error(`Ошибка при обновлении фильтра с id ${id}:`, error);
            throw error;
        }
    },

    deleteFilter: async (id) => {
        try {
            const response = await api.delete(`/filter/${id}`);
            return response.data;
        } catch (error) {
            console.error(`Ошибка при удалении фильтра с id ${id}:`, error);
            throw error;
        }
    },

    getProducts: async (isActive = null) => {
        try {
            const url = isActive !== null
                ? `/products/isactive/${isActive}`
                : '/products';

            const response = await api.get(url);
            return response.data;
        } catch (error) {
            console.error('Ошибка при получении продуктов:', error);
            throw error;
        }
    },

    getProductsByCategoryId: async (categoryId, isActive = true) => {
        try {
            const response = await api.get(`/products/category/${categoryId}/isactive/${isActive}`);
            return response.data;
        } catch (error) {
            console.error(`Ошибка при получении продуктов для категории ${categoryId}:`, error);
            throw error;
        }
    },

    getProductById: async (id) => {
        try {
            const response = await api.get(`/product/${id}`);
            return response.data;
        } catch (error) {
            console.error(`Ошибка при получении продукта с id ${id}:`, error);
            throw error;
        }
    },

    createProduct: async (productData) => {
        try {
            const response = await api.post('/product', productData);
            return response.data;
        } catch (error) {
            console.error('Ошибка при создании продукта:', error);
            throw error;
        }
    },

    updateProduct: async (id, productData) => {
        try {
            const response = await api.put(`/product/${id}`, productData);
            return response.data;
        } catch (error) {
            console.error(`Ошибка при обновлении продукта с id ${id}:`, error);
            throw error;
        }
    },

    toggleProductActive: async (id, isActive) => {
        try {
            const response = await api.patch(`/product/${id}/isactive/${isActive}`);
            return response.data;
        } catch (error) {
            console.error(`Ошибка при изменении статуса продукта с id ${id}:`, error);
            throw error;
        }
    },

    getIngredients: async () => {
        try {
            const response = await api.get('/ingredients');
            return response.data;
        } catch (error) {
            console.error('Ошибка при получении начинок:', error);
            throw error;
        }
    },

    getIngredientById: async (id) => {
        try {
            const response = await api.get(`/ingredient/${id}`);
            return response.data;
        } catch (error) {
            console.error(`Ошибка при получении начинки с id ${id}:`, error);
            throw error;
        }
    },

    createIngredient: async (ingredientData) => {
        try {
            const response = await api.post('/ingredient', ingredientData);
            return response.data;
        } catch (error) {
            console.error('Ошибка при создании начинки:', error);
            throw error;
        }
    },

    updateIngredient: async (id, ingredientData) => {
        try {
            const response = await api.put(`/ingredient/${id}`, ingredientData);
            return response.data;
        } catch (error) {
            console.error(`Ошибка при обновлении начинки с id ${id}:`, error);
            throw error;
        }
    },

    toggleIngredientActive: async (id, isActive) => {
        try {
            const response = await api.patch(`/ingredient/${id}/isactive/${isActive}`);
            return response.data;
        } catch (error) {
            console.error(`Ошибка при изменении статуса начинки с id ${id}:`, error);
            throw error;
        }
    },
};

export default adminService;