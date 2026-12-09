import React from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import { DEMO } from '../demo/flag'
import { navItems } from '../utils/constants'
import StartPage from './start page/StartPage'
import CartPage from './cart/CartPage'
import CheckoutPage from './cart/CheckoutPage'
import OrderConfirmation from './cart/OrderConfirmation'
import ProductPage from './catalog/ProductPage'
import { useAuth } from '../contexts/AuthContext'

const Main = () => {
    const { isAuthenticated, userRole } = useAuth();

    const filteredNavItems = navItems.filter(
        item => {
            if (item.tKey === 'logIn' || item.tKey === 'registration') {
                return false;
            }

            if (item.tKey === 'adminPanel' && userRole !== '1') {
                return false;
            }

            if (item.tKey === 'profile' && !isAuthenticated) {
                return false;
            }

            return true;
        }
    );

    return (
        <Routes>
            {filteredNavItems.map((item, index) =>
                item.page && (
                    <Route
                        key={index}
                        path={item.path}
                        element={<item.page />}
                    />
                )
            )}

            <Route path={"/"} element={<StartPage />} />

            <Route path={"/product/:id"} element={<ProductPage />} />

            <Route path={"/cart"} element={<CartPage />} />
            <Route path={"/checkout"} element={<CheckoutPage />} />
            <Route path={"/order-confirmation"} element={<OrderConfirmation />} />

            {DEMO && <Route path="*" element={<Navigate to="/" replace />} />}
        </Routes>
    )
}

export default Main