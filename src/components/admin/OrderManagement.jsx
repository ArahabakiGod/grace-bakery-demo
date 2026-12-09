import React, { useState, useEffect } from 'react';
import { Paper, Typography, Box, Button, ButtonGroup, IconButton, Tooltip, Stack } from '@mui/material';
import AddCircleOutlineIcon from '@mui/icons-material/AddCircleOutline';
import OrderList from './orders/OrderList';
import OrderCreate from './orders/OrderCreate';
import OrderStatusChange from './orders/OrderStatusChange';
import OrderDetails from './orders/OrderDetails';
import { orderService } from '../../api/services/orderService';
import { ORDER_STATUS_GROUPS } from '../../utils/constants';
import Loading from '../Loading';
import ErrorPage from '../ErrorPage';

const OrderManagement = () => {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [selectedOrder, setSelectedOrder] = useState(null);
    const [currentStatusGroup, setCurrentStatusGroup] = useState('NEW');
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
    const [isDetailsModalOpen, setIsDetailsModalOpen] = useState(false);
    const [isRefreshing, setIsRefreshing] = useState(false);

    useEffect(() => {
        loadOrders();
    }, [currentStatusGroup]);

    const loadOrders = async () => {
        try {
            setLoading(true);
            const statuses = ORDER_STATUS_GROUPS[currentStatusGroup];
            let data = [];

            try {
                data = await orderService.getOrdersByStatus(statuses);
            } catch (err) {
                console.error('Ошибка API при загрузке заказов:', err);
                data = [];
            }

            setOrders(data || []);
            setError(null);
        } catch (err) {
            console.error('Ошибка при загрузке заказов:', err);
            setError(err.message || 'Не удалось загрузить заказы');
            setOrders([]);
        } finally {
            setLoading(false);
            setIsRefreshing(false);
        }
    };

    const handleRefresh = () => {
        setIsRefreshing(true);
        loadOrders();
    };

    const handleOrderSelect = (order) => {
        setSelectedOrder(order);
        setIsDetailsModalOpen(true);
    };

    const handleStatusGroupChange = (group) => {
        setCurrentStatusGroup(group);
    };

    const handleCreateOrder = () => {
        setIsCreateModalOpen(true);
    };

    const handleOrderCreated = () => {
        setIsCreateModalOpen(false);
        if (currentStatusGroup === 'NEW') {
            loadOrders();
        }
    };

    const handleStatusUpdated = () => {
        loadOrders();
    };

    const handleDetailsClose = () => {
        setIsDetailsModalOpen(false);
        loadOrders();
    };

    const renderStatusGroupButtons = () => {
        const groups = Object.keys(ORDER_STATUS_GROUPS);

        return (
            <ButtonGroup variant="outlined" size="medium" color="secondary" aria-label="status group filter">
                {groups.map(group => (
                    <Button
                        key={group}
                        onClick={() => handleStatusGroupChange(group)}
                        variant={currentStatusGroup === group ? 'contained' : 'outlined'}
                    >
                        {getStatusGroupLabel(group)}
                    </Button>
                ))}
            </ButtonGroup>
        );
    };

    const getStatusGroupLabel = (group) => {
        switch (group) {
            case 'NEW': return 'Новые';
            case 'CANCELED': return 'Отмененные';
            case 'AWAITING': return 'Ожидающие решения';
            case 'IN_PROCESS': return 'В процессе';
            case 'COMPLETED': return 'Завершенные';
            default: return group;
        }
    };

    if (loading && !isRefreshing) {
        return <Loading />;
    }

    if (error) {
        return <ErrorPage message={`Ошибка загрузки заказов: ${error}`} />;
    }

    return (
        <Box sx={{ padding: 2 }}>
            <Stack spacing={2}>
                <Paper sx={{ p: 2 }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                        <Typography variant="h5" component="h1">
                            Управление заказами
                        </Typography>
                        <Tooltip title="Создать новый заказ">
                            <Button
                                variant="contained"
                                color="secondary"
                                startIcon={<AddCircleOutlineIcon />}
                                onClick={handleCreateOrder}
                            >
                                Новый заказ
                            </Button>
                        </Tooltip>
                    </Box>

                    <Box sx={{ mb: 3 }}>
                        {renderStatusGroupButtons()}
                    </Box>

                    <OrderList
                        orders={orders}
                        onOrderSelect={handleOrderSelect}
                        loading={isRefreshing}
                        onRefresh={handleRefresh}
                    />
                </Paper>
            </Stack>

            <OrderCreate
                open={isCreateModalOpen}
                onClose={() => setIsCreateModalOpen(false)}
                onOrderCreated={handleOrderCreated}
            />

            {selectedOrder && (
                <OrderDetails
                    open={isDetailsModalOpen}
                    onClose={handleDetailsClose}
                    order={selectedOrder}
                    onStatusUpdated={handleStatusUpdated}
                />
            )}
        </Box>
    );
};

export default OrderManagement;