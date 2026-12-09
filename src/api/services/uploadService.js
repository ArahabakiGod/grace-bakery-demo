import api from '../axios';

export const uploadService = {
    uploadImage: async (file, productId = 0) => {
        try {
            const formData = new FormData();
            formData.append('file', file);

            formData.append('product_id', productId.toString());


            const response = await api.post('/image', formData);

            return response.data;
        } catch (error) {
            console.error('Error uploading image:', error);
            throw error;
        }
    },

    deleteImageById: async (imageId) => {
        try {
            const response = await api.delete(`/image/${imageId}`);
            return response.data;
        } catch (error) {
            console.error(`Error deleting image ${imageId}:`, error);
            throw error;
        }
    },

    deleteImageByPath: async (filePath) => {
        try {
            const response = await api.delete('/image/file', {
                headers: {
                    'Content-Type': 'text/plain',
                },
                data: filePath
            });
            return response.data;
        } catch (error) {
            console.error('Error deleting image by path:', error);
            throw error;
        }
    }
};

export default uploadService;