import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import i18next from 'i18next';
import { demoTitle } from '../../demo/flag';
import {
    Container,
    Paper,
    Typography,
    TextField,
    Button,
    Grid,
    Box,
    Stepper,
    Step,
    StepLabel,
    Divider,
    List,
    ListItem,
    ListItemText,
    CircularProgress,
    Alert,
    Snackbar
} from '@mui/material';
import { cartService } from '../../api/services/cartService';
import { useAuth } from '../../contexts/AuthContext';
import { useCartAuth } from '../../hooks/useCartAuth';
import { closedDateService } from '../../api/services';

const CheckoutPage = () => {
    const { t } = useTranslation();
    const navigate = useNavigate();
    const { cartId, isAuthenticated } = useAuth();
    const { ensureCart } = useCartAuth();

    const [activeStep, setActiveStep] = useState(0);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState(null);
    const [cart, setCart] = useState(null);
    const [formData, setFormData] = useState({
        firstName: '',
        lastName: '',
        email: '',
        phone: '',
        address: '',
        city: 'Berlin',
        postalCode: '',
        country: 'Germany',
        comment: ''
    });
    const [snackbar, setSnackbar] = useState({
        open: false,
        message: '',
        severity: 'success'
    });

    useEffect(() => {
        loadCartData();
    }, []);

    const loadCartData = async () => {
        setLoading(true);
        try {
            const currentCartId = await ensureCart(true);
            if (!currentCartId) {
                setLoading(false);
                navigate('/cart');
                return;
            }

            const cartData = await cartService.getCart();
            setCart(cartData);

            if (isAuthenticated && cartData.user) {
                setFormData(prev => ({
                    ...prev,
                    firstName: cartData.user.firstName || '',
                    lastName: cartData.user.lastName || '',
                    email: cartData.user.email || '',
                    phone: cartData.user.phone || '',
                    ...(cartData.address ? {
                        address: cartData.address.addressLine || '',
                        city: cartData.address.city || 'Berlin',
                        postalCode: cartData.address.postalCode || '',
                        country: cartData.address.country || 'Germany'
                    } : {})
                }));
            }
        } catch (err) {
            console.error('Error loading cart for checkout:', err);
            setError(err.message || 'Failed to load cart');
        } finally {
            setLoading(false);
        }
    };

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const validateContactInfo = () => {
        const errors = {};

        if (!formData.firstName.trim()) {
            errors.firstName = t('checkout.firstNameRequired', 'First name is required');
        }

        if (!formData.phone.trim()) {
            errors.phone = t('checkout.phoneRequired', 'Phone number is required');
        } else if (!/^\+?[0-9]{10,15}$/.test(formData.phone.replace(/\s/g, ''))) {
            errors.phone = t('checkout.phoneInvalid', 'Invalid phone number');
        }

        if (formData.email && !/\S+@\S+\.\S+/.test(formData.email)) {
            errors.email = t('checkout.emailInvalid', 'Invalid email address');
        }

        return errors;
    };

    const validateDeliveryInfo = () => {
        const errors = {};

        if (!formData.address.trim()) {
            errors.address = t('checkout.addressRequired', 'Address is required');
        }

        if (!formData.city.trim()) {
            errors.city = t('checkout.cityRequired', 'City is required');
        }

        if (!formData.postalCode.trim()) {
            errors.postalCode = t('checkout.postalCodeRequired', 'Postal code is required');
        }

        return errors;
    };

    const handleNext = () => {
        let errors = {};

        if (activeStep === 0) {
            errors = validateContactInfo();
        } else if (activeStep === 1) {
            errors = validateDeliveryInfo();
        }

        if (Object.keys(errors).length > 0) {
            const errorMessages = Object.values(errors).join(', ');
            setSnackbar({
                open: true,
                message: errorMessages,
                severity: 'error'
            });
            return;
        }

        setActiveStep(prevStep => prevStep + 1);
    };

    const handleBack = () => {
        setActiveStep(prevStep => prevStep - 1);
    };

    const handleSubmitOrder = async () => {
        setSubmitting(true);
        try {
            const orderData = {
                ...cart,
                user: {
                    ...cart.user,
                    firstName: formData.firstName,
                    lastName: formData.lastName,
                    email: formData.email,
                    phone: formData.phone
                },
                address: {
                    addressLine: formData.address,
                    city: formData.city,
                    postalCode: formData.postalCode,
                    country: formData.country
                },
                comment: formData.comment,
                status: 'Created',
                date: new Date().toISOString()
            };

            try {
                const closedDates = await closedDateService.getAll();

                const tomorrow = new Date();
                tomorrow.setDate(tomorrow.getDate() + 1);
                tomorrow.setHours(0, 0, 0, 0);

                const isTomorrowClosed = closedDates.some(closedDate => {
                    const date = new Date(closedDate.date);
                    return date.getFullYear() === tomorrow.getFullYear() &&
                        date.getMonth() === tomorrow.getMonth() &&
                        date.getDate() === tomorrow.getDate();
                });

                if (isTomorrowClosed) {
                    setSnackbar({
                        open: true,
                        message: t('checkout.closedDateError', 'К сожалению, ближайшая доступная дата для заказа недоступна. Пожалуйста, свяжитесь с нами для уточнения деталей.'),
                        severity: 'error'
                    });
                    setSubmitting(false);
                    return;
                }
            } catch (err) {
                console.error('Error checking closed dates:', err);
            }

            const completedOrder = await cartService.checkout(cart.id, orderData);

            setSnackbar({
                open: true,
                message: t('checkout.orderSuccess', 'Your order has been placed successfully!'),
                severity: 'success'
            });

            setTimeout(() => {
                navigate('/order-confirmation', {
                    state: {
                        orderId: completedOrder.id,
                        orderNumber: completedOrder.id
                    }
                });
            }, 2000);
        } catch (err) {
            console.error('Error placing order:', err);

            let errorMessage = t('checkout.orderError', 'Failed to place your order. Please try again.');

            if (err.message && err.message.includes('closed date')) {
                errorMessage = t('checkout.closedDateError', 'This date is not available for ordering. Please try later or contact us.');
            } else if (err.message && err.message.includes('Validation error')) {
                errorMessage = t('checkout.validationError', 'Please check your information and try again.');
            }

            setSnackbar({
                open: true,
                message: errorMessage,
                severity: 'error'
            });
        } finally {
            setSubmitting(false);
        }
    };

    const handleCloseSnackbar = () => {
        setSnackbar(prev => ({ ...prev, open: false }));
    };

    const calculateTotal = () => {
        if (!cart || !cart.orderitems) return 0;
        return cart.orderitems.reduce((sum, item) => {
            return sum + (item.cost * item.quantity);
        }, 0);
    };

    if (loading) {
        return (
            <Container maxWidth="lg" sx={{ py: 4 }}>
                <Box display="flex" justifyContent="center" alignItems="center" minHeight="60vh">
                    <CircularProgress />
                </Box>
            </Container>
        );
    }

    if (error) {
        return (
            <Container maxWidth="lg" sx={{ py: 4 }}>
                <Alert severity="error" sx={{ mb: 3 }}>
                    {error}
                </Alert>
                <Button
                    variant="outlined"
                    onClick={() => navigate('/cart')}
                >
                    {t('checkout.backToCart', 'Return to Cart')}
                </Button>
            </Container>
        );
    }

    if (!cart || !cart.orderitems || cart.orderitems.length === 0) {
        return (
            <Container maxWidth="lg" sx={{ py: 4 }}>
                <Paper sx={{ p: 3 }}>
                    <Typography variant="h5" gutterBottom>
                        {t('checkout.emptyCart', 'Your cart is empty')}
                    </Typography>
                    <Button
                        variant="contained"
                        color="primary"
                        onClick={() => navigate('/catalog')}
                        sx={{ mt: 2 }}
                    >
                        {t('checkout.shopNow', 'Shop Now')}
                    </Button>
                </Paper>
            </Container>
        );
    }

    const steps = [
        t('checkout.steps.contactInfo', 'Contact Information'),
        t('checkout.steps.deliveryDetails', 'Delivery Details'),
        t('checkout.steps.review', 'Review & Place Order')
    ];

    return (
        <Container maxWidth="lg" sx={{ py: 4 }}>
            <Paper sx={{ p: 3, mb: 4 }}>
                <Typography variant="h4" gutterBottom>
                    {t('checkout.title', 'Checkout')}
                </Typography>

                <Stepper activeStep={activeStep} sx={{ mb: 4 }}>
                    {steps.map((label) => (
                        <Step key={label}>
                            <StepLabel>{label}</StepLabel>
                        </Step>
                    ))}
                </Stepper>

                <Box>
                    {activeStep === 0 && (
                        <Grid container spacing={3}>
                            <Grid item xs={12} md={6}>
                                <TextField
                                    name="firstName"
                                    label={t('checkout.firstName', 'First Name')}
                                    value={formData.firstName}
                                    onChange={handleInputChange}
                                    fullWidth
                                    required
                                    margin="normal"
                                />
                            </Grid>
                            <Grid item xs={12} md={6}>
                                <TextField
                                    name="lastName"
                                    label={t('checkout.lastName', 'Last Name')}
                                    value={formData.lastName}
                                    onChange={handleInputChange}
                                    fullWidth
                                    margin="normal"
                                />
                            </Grid>
                            <Grid item xs={12} md={6}>
                                <TextField
                                    name="email"
                                    label={t('checkout.email', 'Email')}
                                    type="email"
                                    value={formData.email}
                                    onChange={handleInputChange}
                                    fullWidth
                                    margin="normal"
                                />
                            </Grid>
                            <Grid item xs={12} md={6}>
                                <TextField
                                    name="phone"
                                    label={t('checkout.phone', 'Phone')}
                                    value={formData.phone}
                                    onChange={handleInputChange}
                                    fullWidth
                                    required
                                    margin="normal"
                                />
                            </Grid>
                        </Grid>
                    )}

                    {activeStep === 1 && (
                        <Grid container spacing={3}>
                            <Grid item xs={12}>
                                <TextField
                                    name="address"
                                    label={t('checkout.address', 'Address')}
                                    value={formData.address}
                                    onChange={handleInputChange}
                                    fullWidth
                                    required
                                    margin="normal"
                                />
                            </Grid>
                            <Grid item xs={12} md={6}>
                                <TextField
                                    name="city"
                                    label={t('checkout.city', 'City')}
                                    value={formData.city}
                                    onChange={handleInputChange}
                                    fullWidth
                                    required
                                    margin="normal"
                                />
                            </Grid>
                            <Grid item xs={12} md={6}>
                                <TextField
                                    name="postalCode"
                                    label={t('checkout.postalCode', 'Postal Code')}
                                    value={formData.postalCode}
                                    onChange={handleInputChange}
                                    fullWidth
                                    required
                                    margin="normal"
                                />
                            </Grid>
                            <Grid item xs={12}>
                                <TextField
                                    name="comment"
                                    label={t('checkout.orderComment', 'Order Comment')}
                                    value={formData.comment}
                                    onChange={handleInputChange}
                                    fullWidth
                                    multiline
                                    rows={4}
                                    margin="normal"
                                    placeholder={t('checkout.commentPlaceholder', 'Special instructions for delivery')}
                                />
                            </Grid>
                        </Grid>
                    )}

                    {activeStep === 2 && (
                        <Box>
                            <Typography variant="h6" gutterBottom>
                                {t('checkout.orderSummary', 'Order Summary')}
                            </Typography>

                            <Paper variant="outlined" sx={{ p: 2, mb: 3 }}>
                                <Typography variant="subtitle1" gutterBottom>
                                    {t('checkout.contactInfo', 'Contact Information')}
                                </Typography>
                                <Typography>
                                    {formData.firstName} {formData.lastName}
                                </Typography>
                                <Typography>{formData.phone}</Typography>
                                {formData.email && <Typography>{formData.email}</Typography>}

                                <Divider sx={{ my: 2 }} />

                                <Typography variant="subtitle1" gutterBottom>
                                    {t('checkout.deliveryAddress', 'Delivery Address')}
                                </Typography>
                                <Typography>{formData.address}</Typography>
                                <Typography>
                                    {formData.postalCode}, {formData.city}, {formData.country}
                                </Typography>

                                {formData.comment && (
                                    <>
                                        <Divider sx={{ my: 2 }} />
                                        <Typography variant="subtitle1" gutterBottom>
                                            {t('checkout.comment', 'Comment')}
                                        </Typography>
                                        <Typography>{formData.comment}</Typography>
                                    </>
                                )}
                            </Paper>

                            <Typography variant="h6" gutterBottom>
                                {t('checkout.itemsOrdered', 'Items Ordered')}
                            </Typography>

                            <List>
                                {cart.orderitems.map((item) => (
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
                                <Typography variant="h5">
                                    {t('checkout.total', 'Total')}: {calculateTotal().toFixed(2)}€
                                </Typography>
                            </Box>
                        </Box>
                    )}

                    <Box display="flex" justifyContent="space-between" mt={4}>
                        <Button
                            onClick={activeStep === 0 ? () => navigate('/cart') : handleBack}
                            variant="outlined"
                            disabled={submitting}
                        >
                            {activeStep === 0
                                ? t('checkout.backToCart', 'Back to Cart')
                                : t('checkout.back', 'Back')
                            }
                        </Button>

                        <Button
                            variant="contained"
                            color="primary"
                            onClick={activeStep === steps.length - 1 ? handleSubmitOrder : handleNext}
                            disabled={submitting}
                        >
                            {submitting ? (
                                <CircularProgress size={24} color="inherit" />
                            ) : (
                                activeStep === steps.length - 1
                                    ? t('checkout.placeOrder', 'Place Order')
                                    : t('checkout.next', 'Next')
                            )}
                        </Button>
                    </Box>
                </Box>
            </Paper>

            <Snackbar
                open={snackbar.open}
                autoHideDuration={6000}
                onClose={handleCloseSnackbar}
                anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
            >
                <Alert
                    onClose={handleCloseSnackbar}
                    severity={snackbar.severity}
                    variant="filled"
                >
                    {snackbar.message}
                </Alert>
            </Snackbar>
        </Container>
    );
};

export default CheckoutPage;