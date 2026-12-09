import React, { useState, useEffect } from 'react';
import {
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Button,
    Box,
    Typography
} from '@mui/material';
import ProductSearch from './ProductSearch';

const OrderItemAdd = ({ open, onClose, orderId, onSubmit }) => {
    const handleAddToOrder = (product, options) => {
        const newItem = {
            orderId: orderId,
            productId: product.id,
            productName: product.title_ru,
            sizeId: options.sizeId,
            sizeName: options.sizeName,
            ingredientId: options.ingredientId,
            ingredientName: options.ingredientName,
            price: options.price,
            quantity: options.quantity,
            totalPrice: options.price * options.quantity
        };

        onSubmit(newItem);
    };

    return (
        <Dialog
            open={open}
            onClose={onClose}
            maxWidth="md"
            fullWidth
        >
            <DialogTitle>Добавление позиции в заказ</DialogTitle>

            <DialogContent dividers>
                <Box sx={{ p: 1 }}>
                    <Typography variant="subtitle1" gutterBottom>
                        Найдите продукт и укажите его параметры
                    </Typography>

                    <ProductSearch onProductSelect={handleAddToOrder} />
                </Box>
            </DialogContent>

            <DialogActions>
                <Button onClick={onClose}>Отмена</Button>
            </DialogActions>
        </Dialog>
    );
};

export default OrderItemAdd;