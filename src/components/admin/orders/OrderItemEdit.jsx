import React, { useState, useEffect } from 'react';
import {
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Button,
    TextField,
    Stack,
    FormControl,
    InputLabel,
    Select,
    MenuItem,
    Typography,
    Box,
    CircularProgress,
    Alert
} from '@mui/material';
import { productService } from '../../../api/services';

const OrderItemEdit = ({ open, onClose, item, onSubmit }) => {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [product, setProduct] = useState(null);
    const [sizes, setSizes] = useState([]);
    const [ingredients, setIngredients] = useState([]);

    const [formData, setFormData] = useState({
        id: item ? item.id : null,
        product: item && item.product ? item.product : {
            id: item ? item.productId : '',
            title_ru: item ? item.productName : ''
        },
        size: item && item.size ? item.size : {
            id: item ? item.sizeId : '',
            title_ru: item ? item.sizeName : ''
        },
        ingredient: item && item.ingredient ? item.ingredient : {
            id: item ? item.ingredientId : '',
            title_ru: item ? item.ingredientName : ''
        },
        bakeryoptionals: item && item.bakeryoptionals ? item.bakeryoptionals : [],
        cost: item ? (item.cost || item.price) : 0,
        quantity: item ? item.quantity : 1
    });

    useEffect(() => {
        if (open && item) {
            loadProductDetails();
        }
    }, [open, item]);

    const loadProductDetails = async () => {
        try {
            setLoading(true);
            setError(null);

            const productData = await productService.getById(item.productId);
            setProduct(productData);

            if (productData) {
                setSizes(productData.sizeprices || []);
                setIngredients(productData.ingredients || []);
            }

            setFormData({
                id: item.id,
                productId: item.productId,
                productName: item.productName,
                sizeId: item.sizeId,
                sizeName: item.sizeName,
                ingredientId: item.ingredientId,
                ingredientName: item.ingredientName,
                price: item.price,
                quantity: item.quantity
            });
        } catch (err) {
            console.error('Ошибка при загрузке деталей продукта:', err);
            setError('Не удалось загрузить детали продукта');
        } finally {
            setLoading(false);
        }
    };

    const handleQuantityChange = (e) => {
        const quantity = Math.max(1, parseInt(e.target.value) || 1);
        setFormData(prev => ({
            ...prev,
            quantity
        }));
    };

    const handleSizeChange = (e) => {
        const sizeId = e.target.value;
        const selectedSize = sizes.find(size => size.sizeid === parseInt(sizeId));

        if (selectedSize) {
            setFormData(prev => ({
                ...prev,
                size: {
                    id: selectedSize.sizeid,
                    title_ru: selectedSize.title_ru
                },
                cost: selectedSize.price
            }));
        }
    };

    const handleIngredientChange = (e) => {
        const ingredientId = e.target.value;
        const selectedIngredient = ingredients.find(ing => ing.id === parseInt(ingredientId));

        if (selectedIngredient) {
            setFormData(prev => ({
                ...prev,
                ingredient: {
                    id: selectedIngredient.id,
                    title_ru: selectedIngredient.title_ru
                }
            }));
        }
    };

    const handleSubmit = () => {
        const updatedItem = {
            ...formData,
            order: { id: item.order?.id }
        };

        onSubmit(updatedItem);
    };

    return (
        <Dialog
            open={open}
            onClose={onClose}
            maxWidth="sm"
            fullWidth
        >
            <DialogTitle>Редактирование позиции заказа</DialogTitle>

            <DialogContent dividers>
                {loading ? (
                    <Box sx={{ display: 'flex', justifyContent: 'center', p: 3 }}>
                        <CircularProgress />
                    </Box>
                ) : error ? (
                    <Alert severity="error" sx={{ mb: 2 }}>
                        {error}
                    </Alert>
                ) : (
                    <Stack spacing={2} sx={{ mt: 1 }}>
                        <Box>
                            <Typography variant="h6">{formData.product.title_ru}</Typography>
                            {product && product.description_ru && (
                                <Typography variant="body2" color="text.secondary">
                                    {product.description_ru}
                                </Typography>
                            )}
                        </Box>

                        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
                            <Box sx={{ flex: 1 }}>
                                <FormControl fullWidth>
                                    <InputLabel>Размер</InputLabel>
                                    <Select
                                        value={formData.size.id.toString()}
                                        onChange={handleSizeChange}
                                        label="Размер"
                                    >
                                        {sizes.map((size) => (
                                            <MenuItem key={size.sizeid} value={size.sizeid.toString()}>
                                                {size.title_ru} ({size.diameter}см) - {size.price}€
                                            </MenuItem>
                                        ))}
                                    </Select>
                                </FormControl>
                            </Box>

                            <Box sx={{ flex: 1 }}>
                                <FormControl fullWidth>
                                    <InputLabel>Начинка</InputLabel>
                                    <Select
                                        value={formData.ingredient.id.toString()}
                                        onChange={handleIngredientChange}
                                        label="Начинка"
                                    >
                                        {ingredients.map((ingredient) => (
                                            <MenuItem key={ingredient.id} value={ingredient.id.toString()}>
                                                {ingredient.title_ru}
                                            </MenuItem>
                                        ))}
                                    </Select>
                                </FormControl>
                            </Box>
                        </Stack>

                        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} alignItems="center">
                            <Box sx={{ width: { xs: '100%', sm: '50%' } }}>
                                <TextField
                                    label="Количество"
                                    type="number"
                                    value={formData.quantity}
                                    onChange={handleQuantityChange}
                                    fullWidth
                                    inputProps={{ min: 1 }}
                                />
                            </Box>

                            <Box sx={{ display: 'flex', justifyContent: 'flex-end', flex: 1 }}>
                                <Typography variant="h6">
                                    {(formData.cost * formData.quantity).toFixed(2)}€
                                </Typography>
                            </Box>
                        </Stack>
                    </Stack>
                )}
            </DialogContent>

            <DialogActions>
                <Button onClick={onClose} color='error' variant="contained">Отмена</Button>
                <Button
                    onClick={handleSubmit}
                    variant="contained"
                    disabled={loading}
                >
                    Сохранить
                </Button>
            </DialogActions>
        </Dialog>
    );
};

export default OrderItemEdit;