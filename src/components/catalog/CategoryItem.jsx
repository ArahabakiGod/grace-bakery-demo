import React, { memo } from 'react';
import { Card, CardActionArea, CardMedia, Typography } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { DEMO } from '../../demo/flag';
import { IMAGE_BASE } from '../../utils/imageUtils';
import placeholderImage from '../../images/placeholder.png';

const CategoryItem = memo(({ category, isSelected, onSelect }) => {
    const { i18n } = useTranslation();
    if (!category) return null;

    // Demo only: show the German title when the UI language is German (the original always shows title_ru).
    const title = (DEMO && i18n.language === 'de' && category.title_de) || category.title_ru || 'Без названия';

    const getImageUrl = () => {
        if (!category.image) return placeholderImage;

        try {
            const imagePath = category.image.split('\\').pop();
            return `${IMAGE_BASE}${imagePath}`;
        } catch (e) {
            return placeholderImage;
        }
    };

    return (
        <Card
            className={`h-full transition-all hover:translate-y-[-4px] hover:shadow-md ${isSelected
                ? 'border-2 border-beige-dark bg-beige-light/10'
                : 'bg-white'
                }`}
        >
            <CardActionArea
                onClick={onSelect}
                className="h-full flex flex-col"
                aria-pressed={isSelected}
                aria-label={`Категория: ${title}`}
            >
                <CardMedia
                    component="img"
                    height="140"
                    image={getImageUrl()}
                    alt={`${title} - изображение категории`}
                    onError={(e) => {
                        e.target.src = placeholderImage;
                        console.error('Не удалось загрузить изображение для:', title);
                    }}
                    className="object-cover h-32"
                />
                <div className="p-2 flex-grow flex items-center justify-center">
                    <Typography variant="h6" align="center" sx={DEMO ? { fontSize: '1.05rem', overflowWrap: 'anywhere', hyphens: 'auto' } : undefined}>
                        {title}
                    </Typography>
                </div>
            </CardActionArea>
        </Card>
    );
});

CategoryItem.displayName = 'CategoryItem';

export default CategoryItem;