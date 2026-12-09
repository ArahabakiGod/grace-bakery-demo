import React, { useState, useEffect } from 'react';
import { NavLink } from 'react-router-dom';
import { Badge, IconButton, Tooltip } from '@mui/material';
import ShoppingCartIcon from '@mui/icons-material/ShoppingCart';
import { cartService } from '../../api/services/cartService';
import { useAuth } from '../../contexts/AuthContext';
import { useTranslation } from 'react-i18next';
import { DEMO } from '../../demo/flag';

const CartBadge = () => {
    const [itemCount, setItemCount] = useState(0);
    const [loading, setLoading] = useState(false);
    const { cartId } = useAuth();
    const { t } = useTranslation();

    useEffect(() => {
        if (cartId) {
            loadCartItemCount();
        } else {
            setItemCount(0);
        }
    }, [cartId]);

    // Demo only: the original refreshes the badge only when cartId changes; refresh after any cart mutation too.
    useEffect(() => {
        if (!DEMO) return undefined;
        const refresh = () => loadCartItemCount();
        window.addEventListener('demo:cart', refresh);
        return () => window.removeEventListener('demo:cart', refresh);
    });

    const loadCartItemCount = async () => {
        if (!cartId) return;

        setLoading(true);
        try {
            const cartData = await cartService.getCart();
            const count = (cartData.orderitems || []).reduce((total, item) => total + item.quantity, 0);
            setItemCount(count);
        } catch (err) {
            console.error('Error loading cart count:', err);
            setItemCount(0);
        } finally {
            setLoading(false);
        }
    };

    return (
        <Tooltip title={t('cart.viewCart', 'View Cart')}>
            <NavLink to="/cart">
                <IconButton color="inherit" aria-label="view cart">
                    <Badge
                        badgeContent={itemCount}
                        color="primary"
                        max={99}
                        invisible={itemCount === 0 || loading}
                    >
                        <ShoppingCartIcon className="w-6 h-6 text-beige-dark" />
                    </Badge>
                </IconButton>
            </NavLink>
        </Tooltip>
    );
};

export default CartBadge;