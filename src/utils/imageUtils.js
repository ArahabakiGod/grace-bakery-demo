import { DEMO, DEMO_IMG_BASE } from '../demo/flag';

export const IMAGE_BASE = DEMO ? DEMO_IMG_BASE : '/api/images/';

export const getCategoryImageUrl = (imagePath, fallbackUrl = '/api/placeholder/400/140') => {
    if (!imagePath) return fallbackUrl;

    const filename = imagePath.split('\\').pop();
    return `${IMAGE_BASE}${filename}`;
};

export const getProductImageUrl = (images, fallbackUrl = '/api/placeholder/400/160') => {
    if (!images || !images[0] || !images[0].image) {
        return fallbackUrl;
    }

    const imagePath = images[0].image;
    const filename = imagePath.split('\\').pop();
    return `${IMAGE_BASE}${filename}`;
};

export const handleImageError = (event, fallbackUrl, itemName) => {
    event.target.src = fallbackUrl;
    console.error(`Не удалось загрузить изображение для: ${itemName}`);
};