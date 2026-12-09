
export const getMinPrice = (sizePrices) => {
    if (!sizePrices || sizePrices.length === 0) {
        return null;
    }

    const validPrices = sizePrices
        .map(size => parseFloat(size.price))
        .filter(price => !isNaN(price) && price > 0);

    if (validPrices.length === 0) {
        return null;
    }

    return Math.min(...validPrices);
};

export const formatPrice = (price, currency = '€') => {
    if (price === null || price === undefined || isNaN(price)) {
        return '';
    }

    return `${price.toFixed(2)}${currency}`;
};

export const formatMinPrice = (sizePrices, currency = '€') => {
    const minPrice = getMinPrice(sizePrices);

    if (minPrice === null) {
        return '';
    }

    return `От ${formatPrice(minPrice, currency)}`;
};