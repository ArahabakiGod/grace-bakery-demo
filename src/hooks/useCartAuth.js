import { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useTranslation } from 'react-i18next';

export const useCartAuth = () => {
    const { isAuthenticated, openAuthModal, cartId, updateCartId } = useAuth();
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const { t } = useTranslation();

    /**
     * Ensures the user has a valid cartId, either by:
     * 1. Using existing cartId
     * 2. Prompting login
     * 3. Creating a guest user
     * @param {boolean} skipAuthPrompt - If true, will create guest user without prompting for login
     * @returns {Promise<string|null>} - Returns cartId if successful, null otherwise
     */
    const ensureCart = async (skipAuthPrompt = false) => {
        setLoading(true);
        setError(null);

        try {
            if (cartId) {
                setLoading(false);
                return cartId;
            }

            if (isAuthenticated) {
                try {
                    const response = await fetch('/api/me/cart', {
                        method: 'GET',
                        headers: {
                            'Authorization': `Bearer ${localStorage.getItem('token')}`,
                            'Content-Type': 'application/json'
                        }
                    });

                    if (response.ok) {
                        const data = await response.json();
                        if (data && data.id) {
                            updateCartId(data.id);
                            setLoading(false);
                            return data.id;
                        }
                    }
                } catch (err) {
                    console.error('Error fetching user cart:', err);
                }
            }

            if (!isAuthenticated && !skipAuthPrompt) {
                const shouldLogin = window.confirm(
                    t('cart.authPrompt', 'Would you like to log in? (Click Cancel to continue as guest)')
                );

                if (shouldLogin) {
                    openAuthModal('login');
                    setLoading(false);
                    return null; // User needs to complete login process
                }
            }

            const response = await fetch('/api/user/guest', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                }
            });

            if (!response.ok) {
                throw new Error('Failed to create guest user');
            }

            const data = await response.json();
            if (data && data.cartId) {
                updateCartId(data.cartId);
                setLoading(false);
                return data.cartId;
            } else {
                throw new Error('No cart ID received from server');
            }
        } catch (err) {
            console.error('Cart authentication error:', err);
            setError(err.message || 'Error processing cart');
            setLoading(false);
            return null;
        }
    };

    return {
        ensureCart,
        loading,
        error
    };
};