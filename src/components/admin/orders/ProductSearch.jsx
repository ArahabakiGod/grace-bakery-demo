import React, { useState, useEffect } from 'react';
import {
    TextField,
    Autocomplete,
    Box,
    Stack,
    Button,
    FormControl,
    InputLabel,
    Select,
    MenuItem,
    CircularProgress,
    Typography,
    Alert,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    FormHelperText
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import AddShoppingCartIcon from '@mui/icons-material/AddShoppingCart';
import { productService } from '../../../api/services';

const ProductSearch = ({ onProductSelect }) => {
    const [searchTerm, setSearchTerm] = useState('');
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [selectedProduct, setSelectedProduct] = useState(null);
    const [isOptionsOpen, setIsOptionsOpen] = useState(false);

    const [selectedSize, setSelectedSize] = useState('');
    const [selectedIngredient, setSelectedIngredient] = useState('');
    const [quantity, setQuantity] = useState(1);

    useEffect(() => {
        const fetchProducts = async () => {
            if (!searchTerm || searchTerm.length < 2) return;

            try {
                setLoading(true);
                setError(null);

                const data = await productService.getAll();

                const filtered = data.filter(
                    (product) =>
                        product.title_ru.toLowerCase().includes(searchTerm.toLowerCase()) ||
                        (product.title_de && product.title_de.toLowerCase().includes(searchTerm.toLowerCase()))
                );

                setProducts(filtered);
            } catch (err) {
                console.error('Ошибка при поиске продуктов:', err);
                setError('Не удалось загрузить продукты');
            } finally {
                setLoading(false);
            }
        };

        const debounceTimer = setTimeout(fetchProducts, 300);
        return () => clearTimeout(debounceTimer);
    }, [searchTerm]);

    const handleProductSelect = (product) => {
        setSelectedProduct(product);
        setSelectedSize('');
        setSelectedIngredient('');
        setQuantity(1);
        setIsOptionsOpen(true);
    };

    const handleInputChange = (event, value) => {
        setSearchTerm(value);
    };

    const handleAddToOrder = () => {
        if (!selectedProduct || !selectedSize || !selectedIngredient) {
            return;
        }

        const size = selectedProduct.sizeprices.find(
            (sp) => sp.sizeid === parseInt(selectedSize)
        );

        const ingredient = selectedProduct.ingredients.find(
            (i) => i.id === parseInt(selectedIngredient)
        );

        if (!size || !ingredient) {
            return;
        }

        const options = {
            sizeId: size.sizeid,
            sizeName: size.title_ru,
            ingredientId: ingredient.id,
            ingredientName: ingredient.title_ru,
            price: size.price,
            quantity
        };

        onProductSelect(selectedProduct, options);
        setIsOptionsOpen(false);
        setSelectedProduct(null);
        setSelectedSize('');
        setSelectedIngredient('');
        setQuantity(1);
    };

    const getSizeInfo = (size) => {
        return `${size.title_ru} (${size.diameter}см) - ${size.price}€`;
    };

    const getSelectedSizePrice = () => {
        if (!selectedProduct || !selectedSize) return 0;

        const size = selectedProduct.sizeprices.find(
            (sp) => sp.sizeid === parseInt(selectedSize)
        );

        return size ? size.price : 0;
    };

    return (
        <Box>
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                <Autocomplete
                    options={products}
                    getOptionLabel={(option) => option.title_ru || ''}
                    inputValue={searchTerm}
                    onInputChange={handleInputChange}
                    onChange={(event, newValue) => {
                        if (newValue) {
                            handleProductSelect(newValue);
                        }
                    }}
                    loading={loading}
                    sx={{ width: '100%' }}
                    renderInput={(params) => (
                        <TextField
                            {...params}
                            label="Поиск продукта по названию"
                            variant="outlined"
                            InputProps={{
                                ...params.InputProps,
                                endAdornment: (
                                    <>
                                        {loading ? <CircularProgress color="inherit" size={20} /> : null}
                                        {params.InputProps.endAdornment}
                                    </>
                                ),
                                startAdornment: <SearchIcon sx={{ mr: 1, color: 'text.secondary' }} />
                            }}
                        />
                    )}
                    renderOption={(props, option) => (
                        <li {...props}>
                            <Box sx={{ display: 'flex', flexDirection: 'column' }}>
                                <Typography variant="body1">{option.title_ru}</Typography>
                                <Typography variant="caption" color="text.secondary">
                                    ID: {option.id}
                                    {option.sizeprices && option.sizeprices.length > 0 &&
                                        ` • от ${Math.min(...option.sizeprices.map(sp => sp.price))}€`
                                    }
                                </Typography>
                            </Box>
                        </li>
                    )}
                />
            </Box>

            {error && (
                <Alert severity="error" sx={{ mb: 2 }}>
                    {error}
                </Alert>
            )}

            <Dialog
                open={isOptionsOpen}
                onClose={() => setIsOptionsOpen(false)}
                maxWidth="sm"
                fullWidth
            >
                <DialogTitle>Параметры продукта</DialogTitle>
                <DialogContent>
                    {selectedProduct && (
                        <Stack spacing={2} sx={{ mt: 1 }}>
                            <Box>
                                <Typography variant="h6">{selectedProduct.title_ru}</Typography>
                                {selectedProduct.description_ru && (
                                    <Typography variant="body2" color="text.secondary">
                                        {selectedProduct.description_ru}
                                    </Typography>
                                )}
                            </Box>

                            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
                                <Box sx={{ flex: 1 }}>
                                    <FormControl fullWidth required error={!selectedSize}>
                                        <InputLabel>Размер</InputLabel>
                                        <Select
                                            value={selectedSize}
                                            onChange={(e) => setSelectedSize(e.target.value)}
                                            label="Размер"
                                        >
                                            {selectedProduct.sizeprices.map((size) => (
                                                <MenuItem key={size.sizeid} value={size.sizeid}>
                                                    {getSizeInfo(size)}
                                                </MenuItem>
                                            ))}
                                        </Select>
                                        <FormHelperText>
                                            {selectedSize &&
                                                `До ${selectedProduct.sizeprices.find(s => s.sizeid === parseInt(selectedSize))?.persons || 0} персон`
                                            }
                                        </FormHelperText>
                                    </FormControl>
                                </Box>

                                <Box sx={{ flex: 1 }}>
                                    <FormControl fullWidth required error={!selectedIngredient}>
                                        <InputLabel>Начинка</InputLabel>
                                        <Select
                                            value={selectedIngredient}
                                            onChange={(e) => setSelectedIngredient(e.target.value)}
                                            label="Начинка"
                                        >
                                            {selectedProduct.ingredients.map((ingredient) => (
                                                <MenuItem key={ingredient.id} value={ingredient.id}>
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
                                        value={quantity}
                                        onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value) || 1))}
                                        fullWidth
                                        inputProps={{ min: 1 }}
                                    />
                                </Box>

                                <Box sx={{ display: 'flex', justifyContent: 'flex-end', flex: 1 }}>
                                    <Typography variant="h6">
                                        {(getSelectedSizePrice() * quantity).toFixed(2)}€
                                    </Typography>
                                </Box>
                            </Stack>
                        </Stack>
                    )}
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setIsOptionsOpen(false)} color='error'>Отмена</Button>
                    <Button
                        onClick={handleAddToOrder}
                        variant="contained"
                        color='secondary'
                        startIcon={<AddShoppingCartIcon />}
                        disabled={!selectedSize || !selectedIngredient}
                    >
                        Добавить в заказ
                    </Button>
                </DialogActions>
            </Dialog>
        </Box>
    );
};

export default ProductSearch;