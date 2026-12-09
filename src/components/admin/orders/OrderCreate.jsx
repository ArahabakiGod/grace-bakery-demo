import React, { useState, useEffect } from 'react';
import {
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Button,
    TextField,
    Stack,
    Typography,
    Box,
    Paper,
    Divider,
    Snackbar,
    Alert
} from '@mui/material';
import { orderService } from '../../../api/services/orderService';
import ProductSearch from './ProductSearch';
import OrderItemsList from './OrderItemsList';

const OrderCreate = ({ open, onClose, onOrderCreated }) => {
    const [loading, setLoading] = useState(false);
    const [orderItems, setOrderItems] = useState([]);
    const [error, setError] = useState(null);
    const [formData, setFormData] = useState({
        user: {
            firstName: '',
            phone: '',
            email: '',
        },
        address: {
            addressLine: '',
            city: 'Berlin',
            country: 'Germany',
            postalCode: '',
        },
        comment: '',
        orderstatus: {
            status: 'Created',
            date: new Date().toISOString()
        }
    });
    const [currentStep, setCurrentStep] = useState(1);
    const [snackbar, setSnackbar] = useState({
        open: false,
        message: '',
        severity: 'success'
    });

    useEffect(() => {
        if (open) {
            setFormData({
                user: {
                    firstName: '',
                    phone: '',
                    email: '',
                },
                address: {
                    addressLine: '',
                    city: 'Berlin',
                    country: 'Germany',
                    postalCode: '',
                },
                comment: '',
                orderstatus: {
                    status: 'Created',
                    date: new Date().toISOString()
                }
            });
            setOrderItems([]);
            setCurrentStep(1);
            setError(null);
        }
    }, [open]);

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        if (name.includes('.')) {
            const [parent, child] = name.split('.');
            setFormData(prev => ({
                ...prev,
                [parent]: {
                    ...prev[parent],
                    [child]: value
                }
            }));
        } else {
            setFormData(prev => ({
                ...prev,
                [name]: value
            }));
        }
    };

    const handleAddItem = (product, options) => {
        const newItem = {
            product: {
                id: product.id,
                title_ru: product.title_ru
            },
            size: {
                id: options.sizeId,
                title_ru: options.sizeName
            },
            ingredient: {
                id: options.ingredientId,
                title_ru: options.ingredientName
            },
            bakeryoptionals: [],
            quantity: options.quantity,
            cost: options.price
        };

        setOrderItems(prev => [...prev, newItem]);
    };

    const handleRemoveItem = (index) => {
        setOrderItems(prev => prev.filter((_, i) => i !== index));
    };

    const handleUpdateItemQuantity = (index, newQuantity) => {
        setOrderItems(prev => {
            const updated = [...prev];
            updated[index] = {
                ...updated[index],
                quantity: newQuantity,
                totalPrice: updated[index].price * newQuantity
            };
            return updated;
        });
    };

    const calculateTotal = () => {
        return orderItems.reduce((sum, item) => sum + (item.cost * item.quantity), 0);
    };

    const validateStep1 = () => {
        if (!formData.user.firstName.trim()) {
            setError('Пожалуйста, укажите имя клиента');
            return false;
        }
        if (!formData.user.phone.trim()) {
            setError('Пожалуйста, укажите телефон клиента');
            return false;
        }
        return true;
    };

    const validateStep2 = () => {
        if (orderItems.length === 0) {
            setError('Добавьте хотя бы одну позицию в заказ');
            return false;
        }
        return true;
    };

    const handleNextStep = () => {
        if (currentStep === 1 && validateStep1()) {
            setCurrentStep(2);
            setError(null);
        }
    };

    const handlePrevStep = () => {
        setCurrentStep(1);
        setError(null);
    };

    const handleSubmit = async () => {
        if (!validateStep2()) {
            return;
        }

        try {
            setLoading(true);
            setError(null);

            const total = calculateTotal();

            const orderData = {
                ...formData,
                orderitems: orderItems,
                total: total,
                final_sum: total,
                date: new Date().toISOString()
            };

            await orderService.createOrderByAdmin(
                orderData,
                formData.user.email || '',
                formData.user.phone || ''
            );

            setSnackbar({
                open: true,
                message: 'Заказ успешно создан',
                severity: 'success'
            });

            if (onOrderCreated) {
                onOrderCreated();
            }
        } catch (err) {
            console.error('Ошибка при создании заказа:', err);
            setError('Не удалось создать заказ: ' + (err.message || 'неизвестная ошибка'));
            setSnackbar({
                open: true,
                message: 'Не удалось создать заказ',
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
            <DialogTitle>Создание нового заказа</DialogTitle>

            <DialogContent dividers>
                {currentStep === 1 ? (
                    <Stack spacing={2}>
                        <Typography variant="subtitle1" gutterBottom>
                            Шаг 1: Информация о клиенте
                        </Typography>

                        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
                            <Box sx={{ flex: 1 }}>
                                <TextField
                                    name="user.firstName"
                                    label="Имя клиента"
                                    value={formData.user.firstName}
                                    onChange={handleInputChange}
                                    fullWidth
                                    required
                                    error={error && !formData.user.firstName}
                                />
                            </Box>

                            <Box sx={{ flex: 1 }}>
                                <TextField
                                    name="user.phone"
                                    label="Телефон клиента"
                                    value={formData.user.phone}
                                    onChange={handleInputChange}
                                    fullWidth
                                    required
                                    error={error && !formData.user.phone}
                                />
                            </Box>
                        </Stack>

                        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
                            <Box sx={{ flex: 1 }}>
                                <TextField
                                    name="user.email"
                                    label="Email"
                                    type="email"
                                    value={formData.user.email}
                                    onChange={handleInputChange}
                                    fullWidth
                                />
                            </Box>

                            <Box sx={{ flex: 1 }}>
                                <TextField
                                    name="address.addressLine"
                                    label="Адрес доставки"
                                    value={formData.address.addressLine}
                                    onChange={handleInputChange}
                                    fullWidth
                                />
                            </Box>
                        </Stack>

                        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
                            <Box sx={{ flex: 1 }}>
                                <TextField
                                    name="address.city"
                                    label="Город"
                                    value={formData.address.city}
                                    onChange={handleInputChange}
                                    fullWidth
                                />
                            </Box>

                            <Box sx={{ flex: 1 }}>
                                <TextField
                                    name="address.postalCode"
                                    label="Почтовый индекс"
                                    value={formData.address.postalCode}
                                    onChange={handleInputChange}
                                    fullWidth
                                />
                            </Box>
                        </Stack>

                        <Box>
                            <TextField
                                name="comment"
                                label="Комментарий к заказу"
                                value={formData.comment}
                                onChange={handleInputChange}
                                fullWidth
                                multiline
                                rows={3}
                            />
                        </Box>
                    </Stack>
                ) : (
                    <Box>
                        <Typography variant="subtitle1" gutterBottom>
                            Шаг 2: Позиции заказа
                        </Typography>

                        <Paper sx={{ p: 2, mb: 2 }}>
                            <ProductSearch onProductSelect={handleAddItem} />
                        </Paper>

                        <Divider sx={{ my: 2 }} />

                        <OrderItemsList
                            items={orderItems}
                            onRemoveItem={handleRemoveItem}
                            onUpdateQuantity={handleUpdateItemQuantity}
                        />

                        <Box sx={{ mt: 2, display: 'flex', justifyContent: 'flex-end' }}>
                            <Typography variant="h6">
                                Итого: {calculateTotal().toFixed(2)}€
                            </Typography>
                        </Box>
                    </Box>
                )}

                {error && (
                    <Alert severity="error" sx={{ mt: 2 }}>
                        {error}
                    </Alert>
                )}
            </DialogContent>

            <DialogActions>
                {currentStep === 2 && (
                    <Button onClick={handlePrevStep} color="secondary">
                        Назад
                    </Button>
                )}
                <Button onClick={onClose} color="error">
                    Отмена
                </Button>
                {currentStep === 1 ? (
                    <Button
                        onClick={handleNextStep}
                        color="secondary"
                        variant="contained"
                        disabled={loading}
                    >
                        Далее
                    </Button>
                ) : (
                    <Button
                        onClick={handleSubmit}
                        color="secondary"
                        variant="contained"
                        disabled={loading}
                    >
                        {loading ? 'Создание...' : 'Создать заказ'}
                    </Button>
                )}
            </DialogActions>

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

export default OrderCreate;