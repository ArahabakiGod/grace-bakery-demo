import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
    Container,
    Typography,
    Box,
    Paper,
    Button,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    TextField,
    IconButton,
    Divider,
    CircularProgress,
    Alert,
    Snackbar
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import RemoveIcon from '@mui/icons-material/Remove';
import DeleteIcon from '@mui/icons-material/Delete';
import ShoppingCartIcon from '@mui/icons-material/ShoppingCart';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import { cartService } from '../../api/services/cartService';
import { useAuth } from '../../contexts/AuthContext';
import { useCartAuth } from '../../hooks/useCartAuth';

const CartPage = () => {
    const { t, i18n } = useTranslation();
    const currentLanguage = i18n.language || 'ru';
    const navigate = useNavigate();
    const { cartId } = useAuth();
    const { ensureCart } = useCartAuth();

    const [cartItems, setCartItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [snackbar, setSnackbar] = useState({
        open: false,
        message: '',
        severity: 'success'
    });

    useEffect(() => {
        loadCart();
    }, [cartId]);

    const loadCart = async () => {
        setLoading(true);
        try {
            const currentCartId = await ensureCart(true);
            if (!currentCartId) {
                setLoading(false);
                return;
            }

            const cartData = await cartService.getCart();
            setCartItems(cartData.orderitems || []);
        } catch (err) {
            console.error('Error loading cart:', err);
            setError(err.message || 'Failed to load cart');
        } finally {
            setLoading(false);
        }
    };

    const handleUpdateQuantity = async (itemId, currentQuantity, increment) => {
        const newQuantity = Math.max(1, currentQuantity + increment);
        if (newQuantity === currentQuantity) return;

        try {
            const itemToUpdate = cartItems.find(item => item.id === itemId);
            if (!itemToUpdate) return;

            const updatedItem = {
                ...itemToUpdate,
                quantity: newQuantity
            };

            await cartService.updateItem(itemId, updatedItem);

            setCartItems(prevItems =>
                prevItems.map(item =>
                    item.id === itemId
                        ? { ...item, quantity: newQuantity }
                        : item
                )
            );

            setSnackbar({
                open: true,
                message: t('cart.quantityUpdated', 'Quantity updated'),
                severity: 'success'
            });
        } catch (err) {
            console.error('Error updating quantity:', err);
            setSnackbar({
                open: true,
                message: t('cart.updateError', 'Failed to update quantity'),
                severity: 'error'
            });
        }
    };

    const handleUpdateComment = async (itemId, comment) => {
        try {
            await cartService.updateItemComment(itemId, comment);

            setCartItems(prevItems =>
                prevItems.map(item =>
                    item.id === itemId
                        ? { ...item, comment }
                        : item
                )
            );

            setSnackbar({
                open: true,
                message: t('cart.commentUpdated', 'Comment updated'),
                severity: 'success'
            });
        } catch (err) {
            console.error('Error updating comment:', err);
            setSnackbar({
                open: true,
                message: t('cart.updateError', 'Failed to update comment'),
                severity: 'error'
            });
        }
    };

    const handleRemoveItem = async (itemId) => {
        try {
            await cartService.removeItem(itemId);

            setCartItems(prevItems => prevItems.filter(item => item.id !== itemId));

            setSnackbar({
                open: true,
                message: t('cart.itemRemoved', 'Item removed from cart'),
                severity: 'success'
            });
        } catch (err) {
            console.error('Error removing item:', err);
            setSnackbar({
                open: true,
                message: t('cart.removeError', 'Failed to remove item'),
                severity: 'error'
            });
        }
    };

    const handleCheckout = () => {
        navigate('/checkout');
    };

    const handleContinueShopping = () => {
        navigate('/catalog');
    };

    const handleCloseSnackbar = () => {
        setSnackbar(prev => ({ ...prev, open: false }));
    };

    const getTitleField = () => currentLanguage === 'de' ? 'title_de' : 'title_ru';

    const calculateTotal = () => {
        return cartItems.reduce((sum, item) => {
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
                    startIcon={<ArrowBackIcon />}
                    onClick={handleContinueShopping}
                >
                    {t('cart.backToCatalog', 'Return to catalog')}
                </Button>
            </Container>
        );
    }

    return (
        <Container maxWidth="lg" sx={{ py: 4 }}>
            <Paper sx={{ p: 3, mb: 4 }}>
                <Typography variant="h4" gutterBottom display="flex" alignItems="center">
                    <ShoppingCartIcon sx={{ mr: 1 }} />
                    {t('cart.title', 'Your Cart')}
                </Typography>

                {cartItems.length === 0 ? (
                    <Box py={4} textAlign="center">
                        <Typography variant="h6" color="text.secondary" gutterBottom>
                            {t('cart.empty', 'Your cart is empty')}
                        </Typography>
                        <Button
                            variant="contained"
                            color="primary"
                            onClick={handleContinueShopping}
                            sx={{ mt: 2 }}
                        >
                            {t('cart.startShopping', 'Start Shopping')}
                        </Button>
                    </Box>
                ) : (
                    <>
                        <TableContainer component={Paper} variant="outlined" sx={{ mb: 3 }}>
                            <Table>
                                <TableHead>
                                    <TableRow>
                                        <TableCell>{t('cart.product', 'Product')}</TableCell>
                                        <TableCell>{t('cart.size', 'Size')}</TableCell>
                                        <TableCell>{t('cart.filling', 'Filling')}</TableCell>
                                        <TableCell align="right">{t('cart.price', 'Price')}</TableCell>
                                        <TableCell align="center">{t('cart.quantity', 'Quantity')}</TableCell>
                                        <TableCell align="right">{t('cart.total', 'Total')}</TableCell>
                                        <TableCell align="right">{t('cart.actions', 'Actions')}</TableCell>
                                    </TableRow>
                                </TableHead>
                                <TableBody>
                                    {cartItems.map((item) => (
                                        <React.Fragment key={item.id}>
                                            <TableRow>
                                                <TableCell>
                                                    {item.product ? item.product[getTitleField()] : item.productName}
                                                </TableCell>
                                                <TableCell>
                                                    {item.size ? item.size[getTitleField()] : item.sizeName}
                                                </TableCell>
                                                <TableCell>
                                                    {item.ingredient ? item.ingredient[getTitleField()] : item.ingredientName}
                                                </TableCell>
                                                <TableCell align="right">
                                                    {item.cost.toFixed(2)}€
                                                </TableCell>
                                                <TableCell align="center">
                                                    <Box display="flex" alignItems="center" justifyContent="center">
                                                        <IconButton
                                                            size="small"
                                                            onClick={() => handleUpdateQuantity(item.id, item.quantity, -1)}
                                                        >
                                                            <RemoveIcon fontSize="small" />
                                                        </IconButton>
                                                        <Typography sx={{ mx: 1 }}>
                                                            {item.quantity}
                                                        </Typography>
                                                        <IconButton
                                                            size="small"
                                                            onClick={() => handleUpdateQuantity(item.id, item.quantity, 1)}
                                                        >
                                                            <AddIcon fontSize="small" />
                                                        </IconButton>
                                                    </Box>
                                                </TableCell>
                                                <TableCell align="right">
                                                    {(item.cost * item.quantity).toFixed(2)}€
                                                </TableCell>
                                                <TableCell align="right">
                                                    <IconButton
                                                        color="error"
                                                        onClick={() => handleRemoveItem(item.id)}
                                                    >
                                                        <DeleteIcon />
                                                    </IconButton>
                                                </TableCell>
                                            </TableRow>
                                            <TableRow>
                                                <TableCell colSpan={7}>
                                                    <TextField
                                                        label={t('cart.comment', 'Comment')}
                                                        variant="outlined"
                                                        size="small"
                                                        fullWidth
                                                        value={item.comment || ''}
                                                        onChange={(e) => handleUpdateComment(item.id, e.target.value)}
                                                        placeholder={t('cart.commentPlaceholder', 'Special instructions for this item')}
                                                    />
                                                </TableCell>
                                            </TableRow>
                                        </React.Fragment>
                                    ))}
                                </TableBody>
                            </Table>
                        </TableContainer>

                        <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
                            <Button
                                variant="outlined"
                                startIcon={<ArrowBackIcon />}
                                onClick={handleContinueShopping}
                            >
                                {t('cart.continueShopping', 'Continue Shopping')}
                            </Button>
                            <Typography variant="h5">
                                {t('cart.total', 'Total')}: {calculateTotal().toFixed(2)}€
                            </Typography>
                        </Box>

                        <Divider sx={{ my: 3 }} />

                        <Box display="flex" justifyContent="flex-end">
                            <Button
                                variant="contained"
                                color="primary"
                                size="large"
                                onClick={handleCheckout}
                            >
                                {t('cart.proceedToCheckout', 'Proceed to Checkout')}
                            </Button>
                        </Box>
                    </>
                )}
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

export default CartPage;