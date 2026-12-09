import api from '../axios';

export const cartService = {
    /**
     * Get current user's cart
     * @returns {Promise} Cart data
     */
    getCart: async () => {
        try {
            const response = await api.get('/me/cart');
            return response.data;
        } catch (error) {
            console.error('Error fetching cart:', error);
            throw error;
        }
    },

    /**
     * Add item to cart
     * @param {Object} orderItem - OrderItem data
     * @returns {Promise} Added item data
     */
    addItem: async (orderItem) => {
        try {
            const response = await api.post('/orderitem', orderItem);
            return response.data;
        } catch (error) {
            console.error('Error adding item to cart:', error);
            throw error;
        }
    },

    /**
     * Update cart item
     * @param {number} itemId - OrderItem ID to update
     * @param {Object} updatedItem - Updated OrderItem data
     * @returns {Promise} Updated item data
     */
    updateItem: async (itemId, updatedItem) => {
        try {
            const response = await api.put(`/orderitem/${itemId}`, updatedItem);
            return response.data;
        } catch (error) {
            console.error(`Error updating cart item ${itemId}:`, error);
            throw error;
        }
    },

    /**
     * Update item comment
     * @param {number} itemId - OrderItem ID
     * @param {string} comment - New comment text
     * @returns {Promise} Updated item data
     */
    updateItemComment: async (itemId, comment) => {
        try {
            const response = await api.patch(`/orderitem/${itemId}/comment/${encodeURIComponent(comment)}`);
            return response.data;
        } catch (error) {
            console.error(`Error updating comment for item ${itemId}:`, error);
            throw error;
        }
    },

    /**
     * Remove item from cart
     * @param {number} itemId - OrderItem ID to remove
     * @returns {Promise} Response data
     */
    removeItem: async (itemId) => {
        try {
            const response = await api.delete(`/orderitem/${itemId}`);
            return response.data;
        } catch (error) {
            console.error(`Error removing item ${itemId} from cart:`, error);
            throw error;
        }
    },

    /**
     * Convert cart to order with additional information
     * @param {number} cartId - Cart ID
     * @param {Object} orderData - Order information (address, comments, etc.)
     * @returns {Promise} Updated order data
     */
    checkout: async (cartId, orderData) => {
        try {
            const response = await api.put(`/order/${cartId}`, orderData);
            return response.data;
        } catch (error) {
            console.error('Error during checkout:', error);
            throw error;
        }
    },

    mergeGuestCart: async (guestCartId) => {
        try {
            const response = await api.get(`/me/mergecartfromguest/${guestCartId}`);
            return response.data;
        } catch (error) {
            console.error(`Error merging guest cart ${guestCartId}:`, error);
            throw error;
        }
    },

    replaceWithGuestCart: async (guestCartId) => {
        try {
            const response = await api.get(`/me/replacecartfromguest/${guestCartId}`);
            return response.data;
        } catch (error) {
            console.error(`Error replacing cart with guest cart ${guestCartId}:`, error);
            throw error;
        }
    }
};

export default cartService;