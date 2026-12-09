import api from '../axios';

export const orderService = {
    getAllOrders: async (params = {}) => {
        try {
            const response = await api.get('/orders', { params });

            if (!response.data) return [];
            return response.data;
        } catch (error) {
            console.error('Error fetching orders:', error);

            const errorMessage = error.response?.data?.message || error.message || 'Unknown error';
            throw new Error(`Failed to fetch orders: ${errorMessage}`);
        }
    },

    getOrderById: async (id) => {
        try {
            const response = await api.get(`/order/${id}`);
            return response.data;
        } catch (error) {
            console.error(`Error fetching order ${id}:`, error);

            if (error.response?.status === 404) {
                throw new Error(`Order #${id} not found`);
            } else if (error.response?.status === 403) {
                throw new Error('You do not have permission to view this order');
            } else {
                throw new Error(`Failed to fetch order #${id}: ${error.response?.data?.message || error.message || 'Unknown error'}`);
            }
        }
    },

    getOrdersByStatus: async (statusList) => {
        try {
            const response = await api.get('/orders');
            const allOrders = response.data || [];

            return allOrders.filter(order =>
                order.orderstatus &&
                order.orderstatus.status &&
                statusList.includes(order.orderstatus.status)
            );
        } catch (error) {
            console.error('Error fetching orders by status:', error);

            const errorMessage = error.response?.data?.message || error.message || 'Unknown error';
            throw new Error(`Failed to fetch orders by status: ${errorMessage}`);
        }
    },

    getOrdersByDate: async (startDate, endDate) => {
        try {
            const response = await api.get('/orders/date', {
                params: { startDate, endDate }
            });
            return response.data;
        } catch (error) {
            console.error('Error fetching orders by date:', error);

            const errorMessage = error.response?.data?.message || error.message || 'Unknown error';
            throw new Error(`Failed to fetch orders by date range: ${errorMessage}`);
        }
    },

    updateOrderStatus: async (id, orderStatus) => {
        try {
            const response = await api.patch(`/order/${id}/status/${orderStatus.status}`);
            return response.data;
        } catch (error) {
            console.error(`Error updating order ${id} status:`, error);

            if (error.response?.status === 400) {
                throw new Error(`Invalid status transition to "${orderStatus.status}"`);
            } else if (error.response?.status === 404) {
                throw new Error(`Order #${id} not found`);
            } else if (error.response?.status === 403) {
                throw new Error('You do not have permission to update this order');
            } else {
                throw new Error(`Failed to update order status: ${error.response?.data?.message || error.message || 'Unknown error'}`);
            }
        }
    },

    updateOrder: async (id, orderData) => {
        try {
            const response = await api.put(`/order/${id}`, orderData);
            return response.data;
        } catch (error) {
            console.error(`Error updating order ${id}:`, error);

            if (error.response?.status === 400) {
                const validationErrors = error.response.data?.errors || {};
                const errorFields = Object.keys(validationErrors).join(', ');
                throw new Error(`Validation error in fields: ${errorFields || 'unknown fields'}`);
            } else {
                throw new Error(`Failed to update order #${id}: ${error.response?.data?.message || error.message || 'Unknown error'}`);
            }
        }
    },

    createOrder: async (orderData) => {
        try {
            const response = await api.post('/order', orderData);
            return response.data;
        } catch (error) {
            console.error('Error creating order:', error);

            if (error.response?.status === 400) {
                if (error.response.data?.errors) {
                    const validationErrors = error.response.data.errors;
                    const errorFields = Object.keys(validationErrors).join(', ');
                    throw new Error(`Validation error in fields: ${errorFields}`);
                } else if (error.response.data?.message?.includes('closed date')) {
                    throw new Error('This date is not available for ordering. Please select another delivery date.');
                }
            }

            throw new Error(`Failed to create order: ${error.response?.data?.message || error.message || 'Unknown error'}`);
        }
    },

    createOrderByAdmin: async (orderData, email, phone) => {
        try {
            const response = await api.post('/order/admin', orderData, {
                params: {
                    'e-mail': email,
                    'phone': phone
                }
            });
            return response.data;
        } catch (error) {
            console.error('Error creating order by admin:', error);

            if (error.response?.status === 400) {
                if (error.response.data?.message?.includes('closed date')) {
                    throw new Error('This date is not available for ordering. Please select another delivery date.');
                } else if (error.response.data?.message?.includes('user not found')) {
                    throw new Error('User not found with provided email or phone');
                }
            } else if (error.response?.status === 403) {
                throw new Error('You do not have permission to create orders as admin');
            }

            throw new Error(`Failed to create order as admin: ${error.response?.data?.message || error.message || 'Unknown error'}`);
        }
    },

    deleteOrder: async (id) => {
        try {
            const response = await api.delete(`/order/${id}`);
            return response.data;
        } catch (error) {
            console.error(`Error deleting order ${id}:`, error);

            if (error.response?.status === 404) {
                throw new Error(`Order #${id} not found`);
            } else if (error.response?.status === 403) {
                throw new Error('You do not have permission to delete this order');
            }

            throw new Error(`Failed to delete order #${id}: ${error.response?.data?.message || error.message || 'Unknown error'}`);
        }
    },

    addOrderItem: async (orderId, itemData) => {
        try {
            const orderResponse = await api.get(`/order/${orderId}`);
            const order = orderResponse.data;

            if (!order.orderitems) {
                order.orderitems = [];
            }

            itemData.order = { id: orderId };

            order.orderitems.push(itemData);

            const response = await api.put(`/order/${orderId}`, order);
            return response.data;
        } catch (error) {
            console.error(`Error adding item to order ${orderId}:`, error);

            if (error.response?.status === 404) {
                throw new Error(`Order #${orderId} not found`);
            } else if (error.response?.status === 400) {
                const errorMsg = error.response.data?.message || 'Invalid order item data';
                throw new Error(`Failed to add item: ${errorMsg}`);
            }

            throw new Error(`Failed to add item to order: ${error.response?.data?.message || error.message || 'Unknown error'}`);
        }
    },

    updateOrderItem: async (orderId, itemId, itemData) => {
        try {
            const orderResponse = await api.get(`/order/${orderId}`);
            const order = orderResponse.data;

            const itemIndex = order.orderitems.findIndex(item => item.id === itemId);

            if (itemIndex === -1) {
                throw new Error(`Item ${itemId} not found in order ${orderId}`);
            }

            order.orderitems[itemIndex] = {
                ...itemData,
                id: itemId,
                order: { id: orderId }
            };

            const response = await api.put(`/order/${orderId}`, order);
            return response.data;
        } catch (error) {
            console.error(`Error updating item ${itemId} in order ${orderId}:`, error);

            if (error.response?.status === 404) {
                throw new Error(`Order #${orderId} or item #${itemId} not found`);
            } else if (error.response?.status === 403) {
                throw new Error('You do not have permission to update this order');
            }

            throw new Error(`Failed to update order item: ${error.response?.data?.message || error.message || 'Unknown error'}`);
        }
    },

    deleteOrderItem: async (orderId, itemId) => {
        try {
            const orderResponse = await api.get(`/order/${orderId}`);
            const order = orderResponse.data;

            order.orderitems = order.orderitems.filter(item => item.id !== itemId);

            const response = await api.put(`/order/${orderId}`, order);
            return response.data;
        } catch (error) {
            console.error(`Error removing item ${itemId} from order ${orderId}:`, error);

            if (error.response?.status === 404) {
                throw new Error(`Order #${orderId} not found`);
            } else if (error.response?.status === 403) {
                throw new Error('You do not have permission to modify this order');
            }

            throw new Error(`Failed to remove item from order: ${error.response?.data?.message || error.message || 'Unknown error'}`);
        }
    }
};

export default orderService;