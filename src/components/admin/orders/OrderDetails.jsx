import React, { useState, useEffect } from 'react';
import {
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Button,
    Typography,
    Box,
    Divider,
    Stack,
    Paper,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    IconButton,
    Chip,
    TextField,
    CircularProgress,
    Alert,
    Snackbar
} from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import { orderService } from '../../../api/services/orderService';
import OrderStatusChange from './OrderStatusChange';
import OrderItemEdit from './OrderItemEdit';
import OrderItemAdd from './OrderItemAdd';
import Loading from '../../Loading';

const OrderDetails = ({ open, onClose, order, onStatusUpdated }) => {
    const [orderData, setOrderData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [isEditing, setIsEditing] = useState(false);
    const [editingItem, setEditingItem] = useState(null);
    const [isAddingItem, setIsAddingItem] = useState(false);
    const [error, setError] = useState(null);
    const [snackbar, setSnackbar] = useState({
        open: false,
        message: '',
        severity: 'success'
    });

    useEffect(() => {
        if (open && order) {
            loadOrderDetails();
        }
    }, [open, order]);

    const loadOrderDetails = async () => {
        try {
            setLoading(true);
            const data = await orderService.getOrderById(order.id);
            setOrderData(data);
            setError(null);
        } catch (err) {
            console.error(`Ошибка при загрузке заказа #${order.id}:`, err);
            setError('Не удалось загрузить детали заказа');
        } finally {
            setLoading(false);
        }
    };

    const handleStatusChange = async (newStatus) => {
        try {
            setLoading(true);

            await orderService.updateOrderStatus(order.id, newStatus);

            await loadOrderDetails();

            setSnackbar({
                open: true,
                message: 'Статус заказа успешно изменен',
                severity: 'success'
            });

            if (onStatusUpdated) {
                onStatusUpdated();
            }
        } catch (err) {
            console.error('Ошибка при изменении статуса:', err);
            setSnackbar({
                open: true,
                message: 'Не удалось изменить статус заказа',
                severity: 'error'
            });
        } finally {
            setLoading(false);
        }
    };

    const handleEditItem = (item) => {
        setEditingItem(item);
        setIsEditing(true);
    };

    const handleDeleteItem = async (itemId) => {
        if (!window.confirm('Вы уверены, что хотите удалить позицию из заказа?')) {
            return;
        }

        try {
            setLoading(true);
            await orderService.deleteOrderItem(order.id, itemId);

            await loadOrderDetails();

            setSnackbar({
                open: true,
                message: 'Позиция успешно удалена из заказа',
                severity: 'success'
            });
        } catch (err) {
            console.error('Ошибка при удалении позиции:', err);
            setSnackbar({
                open: true,
                message: 'Не удалось удалить позицию из заказа',
                severity: 'error'
            });
        } finally {
            setLoading(false);
        }
    };

    const handleEditSubmit = async (updatedItem) => {
        try {
            setLoading(true);
            await orderService.updateOrderItem(order.id, updatedItem.id, updatedItem);

            await loadOrderDetails();

            setSnackbar({
                open: true,
                message: 'Позиция успешно обновлена',
                severity: 'success'
            });
            setIsEditing(false);
        } catch (err) {
            console.error('Ошибка при обновлении позиции:', err);
            setSnackbar({
                open: true,
                message: 'Не удалось обновить позицию',
                severity: 'error'
            });
        } finally {
            setLoading(false);
        }
    };

    const handleAddItem = async (newItem) => {
        try {
            setLoading(true);
            await orderService.addOrderItem(order.id, newItem);

            await loadOrderDetails();

            setSnackbar({
                open: true,
                message: 'Позиция успешно добавлена в заказ',
                severity: 'success'
            });
            setIsAddingItem(false);
        } catch (err) {
            console.error('Ошибка при добавлении позиции:', err);
            setSnackbar({
                open: true,
                message: 'Не удалось добавить позицию в заказ',
                severity: 'error'
            });
        } finally {
            setLoading(false);
        }
    };

    const handleCloseSnackbar = () => {
        setSnackbar(prev => ({ ...prev, open: false }));
    };

    return (
        <Dialog
            open={open}
            onClose={onClose}
            maxWidth="md"
            fullWidth
        >
            <DialogTitle>
                {loading ? 'Загрузка заказа...' : `Заказ #${order.id}`}
            </DialogTitle>

            <DialogContent dividers>
                {loading && !orderData ? (
                    <Box sx={{ display: 'flex', justifyContent: 'center', p: 3 }}>
                        <CircularProgress />
                    </Box>
                ) : error ? (
                    <Alert severity="error">{error}</Alert>
                ) : orderData && (
                    <>
                        <Stack direction="row" spacing={2} sx={{ flexWrap: { xs: 'wrap', md: 'nowrap' } }}>
                            <Box sx={{ flex: 1, minWidth: { xs: '100%', md: '45%' } }}>
                                <Typography variant="subtitle1" gutterBottom>Информация о клиенте</Typography>
                                <Paper sx={{ p: 2 }}>
                                    <Typography variant="body1">
                                        <strong>Имя:</strong> {orderData.user?.firstName || 'Не указан'}
                                    </Typography>
                                    <Typography variant="body1">
                                        <strong>Телефон:</strong> {orderData.user?.phone || 'Не указан'}
                                    </Typography>
                                    <Typography variant="body1">
                                        <strong>Email:</strong> {orderData.user?.email || 'Не указан'}
                                    </Typography>
                                    <Typography variant="body1">
                                        <strong>Адрес:</strong> {orderData.address?.addressLine || orderData.address?.city || 'Не указан'}
                                    </Typography>
                                </Paper>
                            </Box>

                            <Box sx={{ flex: 1, minWidth: { xs: '100%', md: '45%' } }}>
                                <Typography variant="subtitle1" gutterBottom>Детали заказа</Typography>
                                <Paper sx={{ p: 2 }}>
                                    <Typography variant="body1">
                                        <strong>Дата создания:</strong> {' '}
                                        {new Date(orderData.date).toLocaleDateString()} {' '}
                                        {new Date(orderData.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                    </Typography>
                                    <Typography variant="body1">
                                        <strong>Статус:</strong> {' '}
                                        <Chip
                                            label={orderData.orderstatus?.status || 'Не указан'}
                                            color="primary"
                                            size="small"
                                            sx={{ ml: 1 }}
                                        />
                                    </Typography>
                                    <Typography variant="body1">
                                        <strong>Итоговая сумма:</strong> {orderData.final_sum?.toFixed(2) || orderData.total?.toFixed(2)}€
                                    </Typography>
                                </Paper>
                            </Box>
                        </Stack>

                        <Box sx={{ mt: 3 }}>
                            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                                <Typography variant="subtitle1">Позиции заказа</Typography>
                                <Button
                                    variant="outlined"
                                    size="small"
                                    onClick={() => setIsAddingItem(true)}
                                >
                                    Добавить позицию
                                </Button>
                            </Box>

                            <TableContainer component={Paper}>
                                <Table size="small">
                                    <TableHead>
                                        <TableRow>
                                            <TableCell>ID</TableCell>
                                            <TableCell>Название</TableCell>
                                            <TableCell>Размер</TableCell>
                                            <TableCell>Начинка</TableCell>
                                            <TableCell align="right">Цена</TableCell>
                                            <TableCell align="right">Кол-во</TableCell>
                                            <TableCell align="right">Сумма</TableCell>
                                            <TableCell>Действия</TableCell>
                                        </TableRow>
                                    </TableHead>
                                    <TableBody>
                                        {orderData.orderitems && orderData.orderitems.length > 0 ? (
                                            Array.from(orderData.orderitems).map((item) => (
                                                <TableRow key={item.id}>
                                                    <TableCell>{item.id}</TableCell>
                                                    <TableCell>{item.product?.title_ru || 'Не указан'}</TableCell>
                                                    <TableCell>{item.size?.title_ru || 'Не указан'}</TableCell>
                                                    <TableCell>{item.ingredient?.title_ru || 'Не указан'}</TableCell>
                                                    <TableCell align="right">{item.cost?.toFixed(2)}€</TableCell>
                                                    <TableCell align="right">{item.quantity}</TableCell>
                                                    <TableCell align="right">{(item.cost * item.quantity).toFixed(2)}€</TableCell>
                                                    <TableCell>
                                                        <IconButton
                                                            size="small"
                                                            onClick={() => handleEditItem(item)}
                                                        >
                                                            <EditIcon fontSize="small" />
                                                        </IconButton>
                                                        <IconButton
                                                            size="small"
                                                            onClick={() => handleDeleteItem(item.id)}
                                                            color="error"
                                                        >
                                                            <DeleteIcon fontSize="small" />
                                                        </IconButton>
                                                    </TableCell>
                                                </TableRow>
                                            ))
                                        ) : (
                                            <TableRow>
                                                <TableCell colSpan={8} align="center">
                                                    Нет позиций в заказе
                                                </TableCell>
                                            </TableRow>
                                        )}
                                    </TableBody>
                                </Table>
                            </TableContainer>
                        </Box>

                        <Box sx={{ mt: 2, display: 'flex', justifyContent: 'space-between' }}>
                            <Box>
                                <Typography variant="body2">
                                    <strong>Комментарий к заказу:</strong>
                                </Typography>
                                <TextField
                                    multiline
                                    rows={2}
                                    fullWidth
                                    value={orderData.comment || ''}
                                    variant="outlined"
                                    size="small"
                                    InputProps={{
                                        readOnly: true,
                                    }}
                                    sx={{ mt: 1, minWidth: 300 }}
                                />
                            </Box>
                            <Box sx={{ textAlign: 'right' }}>
                                <Typography variant="h6">
                                    Итого: {orderData.total?.toFixed(2)}€
                                </Typography>
                            </Box>
                        </Box>

                        <Divider sx={{ my: 2 }} />

                        <OrderStatusChange
                            currentStatus={orderData.status}
                            onStatusChange={handleStatusChange}
                        />
                    </>
                )}
            </DialogContent>

            <DialogActions>
                <Button onClick={onClose} color="error">
                    Закрыть
                </Button>
            </DialogActions>

            {isEditing && editingItem && (
                <OrderItemEdit
                    open={isEditing}
                    onClose={() => setIsEditing(false)}
                    item={editingItem}
                    onSubmit={handleEditSubmit}
                />
            )}

            {isAddingItem && (
                <OrderItemAdd
                    open={isAddingItem}
                    onClose={() => setIsAddingItem(false)}
                    orderId={order.id}
                    onSubmit={handleAddItem}
                />
            )}

            <Snackbar
                open={snackbar.open}
                autoHideDuration={6000}
                onClose={handleCloseSnackbar}
                anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
            >
                <Alert
                    onClose={handleCloseSnackbar}
                    severity={snackbar.severity}
                >
                    {snackbar.message}
                </Alert>
            </Snackbar>
        </Dialog>
    );
};

export default OrderDetails;