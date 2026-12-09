import React, { createContext, useState, useContext, useEffect } from 'react';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [userRole, setUserRole] = useState(null);
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [cartId, setCartId] = useState(null);

    const [authModalOpen, setAuthModalOpen] = useState(false);
    const [authModalType, setAuthModalType] = useState('login');

    useEffect(() => {
        const token = localStorage.getItem('token');
        const role = localStorage.getItem('role');
        const savedCartId = localStorage.getItem('cartId');

        setIsAuthenticated(!!token);
        setUserRole(role);
        setCartId(savedCartId);
    }, []);

    const login = (token, role, newCartId = null) => {
        localStorage.setItem('token', token);
        localStorage.setItem('role', role);
        setIsAuthenticated(true);
        setUserRole(role);

        if (newCartId) {
            setCartId(newCartId);
            localStorage.setItem('cartId', newCartId);
        }
    };

    const logout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('role');
        localStorage.removeItem('user');
        setIsAuthenticated(false);
        setUserRole(null);
    };

    const updateCartId = (newCartId) => {
        setCartId(newCartId);
        localStorage.setItem('cartId', newCartId);
    };

    const openAuthModal = (type = 'login') => {
        setAuthModalType(type);
        setAuthModalOpen(true);
    };

    const closeAuthModal = () => {
        setAuthModalOpen(false);
    };

    return (
        <AuthContext.Provider value={{
            isAuthenticated,
            userRole,
            cartId,
            login,
            logout,
            updateCartId,
            authModalOpen,
            authModalType,
            openAuthModal,
            closeAuthModal
        }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);

export default AuthContext;