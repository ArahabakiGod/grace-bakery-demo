import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
    Card,
    CardContent,
    Typography,
    Box,
    FormControl,
    FormHelperText,
    InputLabel,
    Select,
    MenuItem,
    TextField,
    Button,
    Snackbar,
    Alert,
    CircularProgress,
} from '@mui/material';
import { styled } from '@mui/material/styles';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import AddToCartButton from '../cart/AddToCartButton';
import { IMAGE_BASE } from '../../utils/imageUtils';
import { productService } from '../../api/services';

const StyledCard = styled(Card)(({ theme }) => ({
    maxWidth: 1200,
    margin: 'auto',
    marginTop: theme.spacing(3),
    padding: theme.spacing(2)
}));

const ImageThumbnail = styled(Box)(({ theme, selected }) => ({
    width: 80,
    height: 80,
    borderRadius: '8px',
    overflow: 'hidden',
    margin: theme.spacing(0.5),
    cursor: 'pointer',
    border: selected ? `2px solid ${theme.palette.secondary.main}` : '1px solid #eee',
    transition: 'all 0.2s ease',
    '&:hover': {
        transform: 'scale(1.05)',
        boxShadow: theme.shadows[2]
    }
}));

const ProductPage = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { t, i18n } = useTranslation();
    const currentLanguage = i18n.language || 'de';

    const [product, setProduct] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [selectedSize, setSelectedSize] = useState('');
    const [selectedIngredient, setSelectedIngredient] = useState('');
    const [selectedOptions, setSelectedOptions] = useState([]);
    const [quantity, setQuantity] = useState(1);
    const [activeImageIndex, setActiveImageIndex] = useState(0);
    const [snackbar, setSnackbar] = useState({
        open: false,
        message: '',
        severity: 'success'
    });

    useEffect(() => {
        const fetchProduct = async () => {
            try {
                setLoading(true);
                const productId = id;
                const data = await productService.getById(productId);
                setProduct(data);

                if (data.image && data.image.length > 0) {
                    const sortedImages = [...data.image].sort((a, b) => a.id - b.id);
                    const lowestIdIndex = data.image.findIndex(img => img.id === sortedImages[0].id);
                    setActiveImageIndex(lowestIdIndex >= 0 ? lowestIdIndex : 0);
                }
            } catch (err) {
                console.error('Error loading product:', err);
                setError(err.message || t('product.loadError'));
            } finally {
                setLoading(false);
            }
        };

        fetchProduct();
    }, [id, t]);

    const handleBackToCatalog = () => {
        navigate('/catalog');
    };

    const handleCloseSnackbar = () => {
        setSnackbar(prev => ({ ...prev, open: false }));
    };

    if (loading) {
        return (
            <Box display="flex" justifyContent="center" alignItems="center" minHeight="80vh">
                <CircularProgress />
            </Box>
        );
    }

    if (error) {
        return (
            <Box display="flex" justifyContent="center" alignItems="center" minHeight="80vh">
                <Typography color="error">{error}</Typography>
            </Box>
        );
    }

    if (!product) {
        return (
            <Box display="flex" justifyContent="center" alignItems="center" minHeight="80vh">
                <Typography>{t('product.notFound')}</Typography>
            </Box>
        );
    }

    const selectedSizePrice = product.sizeprices.find(
        size => size.sizeid === parseInt(selectedSize)
    )?.price || 0;

    const getTitle = () => currentLanguage === 'de' ? product.title_de : product.title_ru;
    const getDescription = () => currentLanguage === 'de' ? product.description_de : product.description_ru;

    return (
        <StyledCard>
            <CardContent>
                <Button
                    variant="outlined"
                    color="primary"
                    startIcon={<ArrowBackIcon />}
                    onClick={handleBackToCatalog}
                    sx={{ mb: 3 }}
                >
                    {t('product.backToCatalog')}
                </Button>

                <Box sx={{ display: 'flex', flexDirection: { xs: 'column', md: 'row' }, gap: 3 }}>
                    <Box sx={{ flex: 1 }}>
                        <Box
                            sx={{
                                height: 400,
                                width: '100%',
                                borderRadius: 2,
                                overflow: 'hidden',
                                boxShadow: 1,
                                mb: 2,
                                display: 'flex',
                                justifyContent: 'center',
                                alignItems: 'center',
                                bgcolor: 'rgba(0,0,0,0.02)'
                            }}
                        >
                            {product.image && product.image.length > 0 && (
                                <img
                                    src={`${IMAGE_BASE}${product.image[activeImageIndex].image.split('\\').pop()}`}
                                    alt={getTitle()}
                                    style={{
                                        maxHeight: '100%',
                                        maxWidth: '100%',
                                        objectFit: 'contain'
                                    }}
                                />
                            )}
                        </Box>

                        <Box
                            sx={{
                                display: 'flex',
                                flexWrap: 'wrap',
                                justifyContent: 'center'
                            }}
                        >
                            {product.image && product.image.map((img, index) => (
                                <ImageThumbnail
                                    key={img.id}
                                    selected={index === activeImageIndex}
                                    onClick={() => setActiveImageIndex(index)}
                                >
                                    <img
                                        src={`${IMAGE_BASE}${img.image.split('\\').pop()}`}
                                        alt={`${getTitle()} - ${index + 1}`}
                                        style={{
                                            width: '100%',
                                            height: '100%',
                                            objectFit: 'cover'
                                        }}
                                    />
                                </ImageThumbnail>
                            ))}
                        </Box>
                    </Box>

                    <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 2 }}>
                        <Typography variant="h4" gutterBottom>
                            {getTitle()}
                        </Typography>

                        {getDescription() && (
                            <Typography variant="body1" paragraph>
                                {getDescription()}
                            </Typography>
                        )}

                        <FormControl required>
                            <InputLabel>{t('product.size')}</InputLabel>
                            <Select
                                value={selectedSize}
                                onChange={(e) => setSelectedSize(e.target.value)}
                                label={t('product.size')}
                            >
                                {product.sizeprices.map((size) => (
                                    <MenuItem key={size.sizeid} value={size.sizeid}>
                                        {currentLanguage === 'de' ? size.title_de : size.title_ru} - {size.diameter}см - {size.price}€
                                    </MenuItem>
                                ))}
                            </Select>
                            <FormHelperText>
                                {selectedSize &&
                                    `${t('product.upTo')} ${product.sizeprices.find(s => s.sizeid === parseInt(selectedSize))?.persons
                                    } ${t('product.persons')}`
                                }
                            </FormHelperText>
                        </FormControl>

                        <FormControl required>
                            <InputLabel>{t('product.filling')}</InputLabel>
                            <Select
                                value={selectedIngredient}
                                onChange={(e) => setSelectedIngredient(e.target.value)}
                                label={t('product.filling')}
                            >
                                {product.ingredients.map((ingredient) => (
                                    <MenuItem key={ingredient.id} value={ingredient.id}>
                                        {currentLanguage === 'de' ? ingredient.title_de : ingredient.title_ru}
                                    </MenuItem>
                                ))}
                            </Select>
                        </FormControl>

                        {product.bakeryoptionals && product.bakeryoptionals.length > 0 && (
                            <FormControl>
                                <InputLabel>{t('product.additionalOptions')}</InputLabel>
                                <Select
                                    multiple
                                    value={selectedOptions}
                                    onChange={(e) => setSelectedOptions(e.target.value)}
                                    label={t('product.additionalOptions')}
                                >
                                    {product.bakeryoptionals.map((option) => (
                                        <MenuItem key={option.id} value={option.id}>
                                            {currentLanguage === 'de' ? option.title_de : option.title_ru}
                                        </MenuItem>
                                    ))}
                                </Select>
                            </FormControl>
                        )}

                        <Box display="flex" alignItems="center" gap={2}>
                            <TextField
                                type="number"
                                label={t('product.quantity')}
                                value={quantity}
                                onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value) || 1))}
                                InputProps={{ inputProps: { min: 1 } }}
                                sx={{ width: 100 }}
                            />

                            <AddToCartButton
                                product={product}
                                selectedSize={selectedSize}
                                selectedIngredient={selectedIngredient}
                                selectedOptions={selectedOptions}
                                quantity={quantity}
                                disabled={!selectedSize || !selectedIngredient}
                            />
                        </Box>

                        <Typography variant="h6">
                            {t('product.total')}: {(selectedSizePrice * quantity).toFixed(2)}€
                        </Typography>
                    </Box>
                </Box>

                <Snackbar
                    open={snackbar.open}
                    autoHideDuration={6000}
                    onClose={handleCloseSnackbar}
                    anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
                >
                    <Alert onClose={handleCloseSnackbar} severity={snackbar.severity}>
                        {snackbar.message}
                    </Alert>
                </Snackbar>
            </CardContent>
        </StyledCard>
    );
};

export default ProductPage;