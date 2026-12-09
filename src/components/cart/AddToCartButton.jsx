import React, { useState } from 'react';
import { Button, Snackbar, Alert, CircularProgress } from '@mui/material';
import AddShoppingCartIcon from '@mui/icons-material/AddShoppingCart';
import { useTranslation } from 'react-i18next';
import { useCartAuth } from '../../hooks/useCartAuth';
import { cartService } from '../../api/services/cartService';
import { useAuth } from '../../contexts/AuthContext';

const AddToCartButton = ({
    product,
    selectedSize,
    selectedIngredient,
    selectedOptions = [],
    quantity = 1,
    disabled = false
}) => {
    const { t } = useTranslation();
    const { ensureCart, loading: authLoading } = useCartAuth();
    const { isAuthenticated } = useAuth();
    const [loading, setLoading] = useState(false);
    const [snackbar, setSnackbar] = useState({
        open: false,
        message: '',
        severity: 'success'
    });

    const handleAddToCart = async () => {
        if (disabled || !selectedSize || !selectedIngredient) {
            setSnackbar({
                open: true,
                message: t('product.selectSizeAndFilling'),
                severity: 'error'
            });
            return;
        }

        setLoading(true);

        try {
            const cartId = await ensureCart(!isAuthenticated);

            if (!cartId) {
                setLoading(false);
                return;
            }

            const sizePrice = product.sizeprices.find(
                sp => sp.sizeid === parseInt(selectedSize)
            );

            if (!sizePrice) {
                throw new Error('Selected size not found');
            }

            const orderItem = {
                orderId: cartId,
                productId: product.id,
                sizeId: parseInt(selectedSize),
                ingredientId: parseInt(selectedIngredient),
                quantity: quantity,
                optionIds: selectedOptions.map(id => parseInt(id)),
                cost: sizePrice.price,
                comment: ''
            };

            await cartService.addItem(orderItem);

            setSnackbar({
                open: true,
                message: t('product.addedToCart'),
                severity: 'success'
            });
        } catch (error) {
            console.error('Error adding product to cart:', error);
            setSnackbar({
                open: true,
                message: t('cart.addError', 'Failed to add item to cart'),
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
        <>
            <Button
                variant="contained"
                color="primary"
                startIcon={loading || authLoading ? <CircularProgress size={20} color="inherit" /> : <AddShoppingCartIcon />}
                onClick={handleAddToCart}
                disabled={disabled || loading || authLoading}
            >
                {t('product.addToCart')}
            </Button>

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
        </>
    );
};

export default AddToCartButton;