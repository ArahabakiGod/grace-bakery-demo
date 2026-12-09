import React, { memo } from 'react';
import { Paper, Typography } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { DEMO } from '../../demo/flag';
import { IMAGE_BASE } from '../../utils/imageUtils';
import placeholderImage from '../../images/placeholder.png';

const ProductListItem = memo(({ product: productProp }) => {
    const navigate = useNavigate();
    const { i18n } = useTranslation();
    // Demo only: the original list card always renders the Russian fields; in German mode show the German ones.
    const de = DEMO && i18n.language === 'de' && productProp;
    const product = de ? { ...productProp, title_ru: productProp.title_de, description_ru: productProp.description_de } : productProp;

    if (!product) return null;

    const getImageUrl = () => {
        if (!product.image || !product.image[0] || !product.image[0].image) {
            return placeholderImage;
        }

        const imagePath = product.image[0].image.split('\\').pop();
        return `${IMAGE_BASE}${imagePath}`;
    };

    const getMinPrice = () => {
        if (!product.sizeprices || product.sizeprices.length === 0) {
            return null;
        }

        return Math.min(...product.sizeprices.map(size => parseFloat(size.price) || 0));
    };

    const handleClick = () => {
        navigate(`/product/${product.id}`);
    };

    const minPrice = getMinPrice();

    return (
        <Paper
            elevation={1}
            className="p-4 transition-all hover:shadow-md hover:bg-beige-light/5 cursor-pointer"
            onClick={handleClick}
        >
            <div className="flex flex-col sm:flex-row gap-4">
                <div className="w-full sm:w-1/3 md:w-1/4">
                    <div className="h-40 overflow-hidden rounded flex justify-center items-center">
                        <img
                            src={getImageUrl()}
                            alt={product.title_ru || 'Продукт'}
                            className="w-full h-full object-cover"
                            onError={(e) => {
                                e.target.src = placeholderImage;
                                console.error('Не удалось загрузить изображение для:', product.title_ru);
                            }}
                        />
                    </div>
                </div>

                <div className="flex-1 flex flex-col justify-between">
                    <div>
                        <Typography variant="h6" className="text-beige-dark">
                            {product.title_ru || 'Без названия'}
                        </Typography>

                        {product.description_ru && (
                            <Typography variant="body2" className="mt-2 text-gray-600">
                                {product.description_ru.length > 120
                                    ? `${product.description_ru.substring(0, 120)}...`
                                    : product.description_ru}
                            </Typography>
                        )}
                    </div>

                    <div className="mt-4 flex justify-between items-center">
                        <Typography variant="body2" className="text-gray-600">
                            {minPrice !== null ? `${de ? 'Ab' : 'От'} ${minPrice}€` : ''}
                        </Typography>
                        <Typography variant="body2" color="primary">
                            {de ? 'Details →' : 'Подробнее →'}
                        </Typography>
                    </div>
                </div>
            </div>
        </Paper>
    );
});

ProductListItem.displayName = 'ProductListItem';

export default ProductListItem;