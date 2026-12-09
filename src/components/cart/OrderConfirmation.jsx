import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import i18next from 'i18next';
import { demoTitle } from '../../demo/flag';
import {
    Container,
    Paper,
    Typography,
    Box,
    Button,
    Divider,
    List,
    ListItem,
    ListItemText,
    CircularProgress,
    Alert
} from '@mui/material';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import { orderService } from '../../api/services/orderService';

const OrderConfirmation = () => {
    const { t } = useTranslation();
    const location = useLocation();
    const navigate = useNavigate();

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [order, setOrder] = useState(null);

    const orderId = location.state?.orderId || null;

    useEffect(() => {
        if (!orderId) {
            setError(t('orderConfirmation.noOrderId', 'No order ID provided'));
            setLoading(false);
            return;
        }

        const fetchOrderDetails = async () => {
            try {
                const orderData = await orderService.getOrderById(orderId);
                setOrder(orderData);
            } catch (err) {
                console.error(`Error fetching order ${orderId}:`, err);
                setError(t('orderConfirmation.loadError', 'Failed to load order details'));
            } finally {
                setLoading(false);
            }
        };

        fetchOrderDetails();
    }, [orderId, t]);

    const handleReturnToHome = () => {
        navigate('/');
    };

    if (loading) {
        return (
            <Container maxWidth="md" sx={{ py: 8 }}>
                <Box display="flex" justifyContent="center" alignItems="center" minHeight="40vh">
                    <CircularProgress />
                </Box>
            </Container>
        );
    }

    if (error || !order) {
        return (
            <Container maxWidth="md" sx={{ py: 8 }}>
                <Paper sx={{ p: 4 }}>
                    <Alert severity="error" sx={{ mb: 3 }}>
                        {error || t('orderConfirmation.orderNotFound', 'Order not found')}
                    </Alert>
                    <Button
                        variant="contained"
                        color="primary"
                        onClick={handleReturnToHome}
                    >
                        {t('orderConfirmation.returnToHome', 'Return to Home')}
                    </Button>
                </Paper>
            </Container>
        );
    }

    const formatDate = (dateString) => {
        const date = new Date(dateString);
        return new Intl.DateTimeFormat('default', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        }).format(date);
    };

    const calculateTotal = () => {
        if (!order.orderitems) return 0;
        return order.orderitems.reduce((sum, item) => sum + (item.cost * item.quantity), 0);
    };

    return (
        <Container maxWidth="md" sx={{ py: 8 }}>
            <Paper sx={{ p: 4 }}>
                <Box display="flex" flexDirection="column" alignItems="center" mb={4}>
                    <CheckCircleOutlineIcon color="success" sx={{ fontSize: 64, mb: 2 }} />
                    <Typography variant="h4" align="center" gutterBottom>
                        {t('orderConfirmation.thankYou', 'Thank You for Your Order!')}
                    </Typography>
                    <Typography variant="subtitle1" align="center" color="text.secondary">
                        {t('orderConfirmation.emailSent', 'A confirmation has been sent to you.')}
                    </Typography>
                </Box>

                <Box mb={4}>
                    <Typography variant="h5" gutterBottom>
                        {t('orderConfirmation.orderDetails', 'Order Details')}
                    </Typography>
                    <Divider sx={{ mb: 2 }} />

                    <Box display="flex" justifyContent="space-between" mb={2}>
                        <Typography variant="body1">
                            <strong>{t('orderConfirmation.orderNumber', 'Order Number')}:</strong>
                        </Typography>
                        <Typography variant="body1">{order.id}</Typography>
                    </Box>

                    <Box display="flex" justifyContent="space-between" mb={2}>
                        <Typography variant="body1">
                            <strong>{t('orderConfirmation.orderDate', 'Order Date')}:</strong>
                        </Typography>
                        <Typography variant="body1">{formatDate(order.date)}</Typography>
                    </Box>

                    <Box display="flex" justifyContent="space-between" mb={2}>
                        <Typography variant="body1">
                            <strong>{t('orderConfirmation.orderStatus', 'Order Status')}:</strong>
                        </Typography>
                        <Typography variant="body1">{order.orderstatus?.status || 'Created'}</Typography>
                    </Box>
                </Box>

                <Box mb={4}>
                    <Typography variant="h5" gutterBottom>
                        {t('orderConfirmation.items', 'Ordered Items')}
                    </Typography>
                    <Divider sx={{ mb: 2 }} />

                    <List>
                        {order.orderitems.map((item) => (
                            <ListItem key={item.id} divider>
                                <ListItemText
                                    primary={
                                        <Typography>
                                            <strong>{demoTitle(item.product, i18next.language, item.productName)}</strong>
                                            {' - '}
                                            {demoTitle(item.size, i18next.language, item.sizeName)}
                                            {', '}
                                            {demoTitle(item.ingredient, i18next.language, item.ingredientName)}
                                        </Typography>
                                    }
                                    secondary={
                                        <Typography variant="body2" color="text.secondary">
                                            {item.quantity} × {item.cost.toFixed(2)}€ = {(item.quantity * item.cost).toFixed(2)}€
                                        </Typography>
                                    }
                                />
                            </ListItem>
                        ))}
                    </List>

                    <Box display="flex" justifyContent="flex-end" mt={2}>
                        <Typography variant="h6">
                            {t('orderConfirmation.total', 'Total')}: {calculateTotal().toFixed(2)}€
                        </Typography>
                    </Box>
                </Box>

                <Box mb={4}>
                    <Typography variant="h5" gutterBottom>
                        {t('orderConfirmation.deliveryInfo', 'Delivery Information')}
                    </Typography>
                    <Divider sx={{ mb: 2 }} />

                    <Box mb={2}>
                        <Typography variant="body1">
                            <strong>{t('orderConfirmation.name', 'Name')}:</strong> {order.user?.firstName} {order.user?.lastName}
                        </Typography>
                        <Typography variant="body1">
                            <strong>{t('orderConfirmation.phone', 'Phone')}:</strong> {order.user?.phone}
                        </Typography>
                        {order.user?.email && (
                            <Typography variant="body1">
                                <strong>{t('orderConfirmation.email', 'Email')}:</strong> {order.user.email}
                            </Typography>
                        )}
                    </Box>

                    <Typography variant="body1" gutterBottom>
                        <strong>{t('orderConfirmation.address', 'Delivery Address')}:</strong>
                    </Typography>
                    <Typography variant="body1">
                        {order.address?.addressLine}
                    </Typography>
                    <Typography variant="body1">
                        {order.address?.postalCode}, {order.address?.city}, {order.address?.country}
                    </Typography>

                    {order.comment && (
                        <Box mt={2}>
                            <Typography variant="body1" gutterBottom>
                                <strong>{t('orderConfirmation.comments', 'Comments')}:</strong>
                            </Typography>
                            <Typography variant="body1">{order.comment}</Typography>
                        </Box>
                    )}
                </Box>

                <Box display="flex" justifyContent="center">
                    <Button
                        variant="contained"
                        color="primary"
                        size="large"
                        onClick={handleReturnToHome}
                    >
                        {t('orderConfirmation.continueShopping', 'Continue Shopping')}
                    </Button>
                </Box>
            </Paper>
        </Container>
    );
};

export default OrderConfirmation;