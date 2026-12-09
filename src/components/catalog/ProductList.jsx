import React, { memo, useState, useCallback, useEffect } from 'react';
import { Typography } from '@mui/material';
import { FixedSizeList as List } from 'react-window';
import AutoSizer from 'react-virtualized-auto-sizer';
import Loading from '../Loading';
import ProductListItem from './ProductListItem';
import Pagination from './Pagination';

const ITEMS_PER_PAGE = 10;
const DEFAULT_ITEM_HEIGHT = 180;

const ProductList = memo(({
    products,
    loading,
    error,
    pagination = false,
    virtualization = false
}) => {
    const [currentPage, setCurrentPage] = useState(1);
    const [paginatedProducts, setPaginatedProducts] = useState([]);

    const handlePageChange = useCallback((newPage) => {
        setCurrentPage(newPage);
    }, []);

    useEffect(() => {
        if (pagination && products) {
            const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
            const endIndex = startIndex + ITEMS_PER_PAGE;
            setPaginatedProducts(products.slice(startIndex, endIndex));
        } else {
            setPaginatedProducts(products || []);
        }
    }, [products, currentPage, pagination]);

    const renderRow = useCallback(({ index, style }) => {
        const product = paginatedProducts[index];

        return (
            <div style={style} className="mb-4 pr-4">
                <ProductListItem key={product.id} product={product} />
            </div>
        );
    }, [paginatedProducts]);

    if (loading) {
        return <Loading />;
    }

    if (error) {
        return <Typography color="error">{error}</Typography>;
    }

    if (!products || products.length === 0) {
        return <Typography>В данной категории нет товаров</Typography>;
    }

    const totalPages = pagination ? Math.ceil(products.length / ITEMS_PER_PAGE) : 1;

    if (virtualization && paginatedProducts.length > 5) {
        return (
            <div>
                <div id="product-list-top"></div>
                <div style={{ height: Math.min(800, paginatedProducts.length * DEFAULT_ITEM_HEIGHT) }}>
                    <AutoSizer>
                        {({ height, width }) => (
                            <List
                                height={height}
                                width={width}
                                itemCount={paginatedProducts.length}
                                itemSize={DEFAULT_ITEM_HEIGHT}
                            >
                                {renderRow}
                            </List>
                        )}
                    </AutoSizer>
                </div>

                {pagination && (
                    <Pagination
                        currentPage={currentPage}
                        totalPages={totalPages}
                        onPageChange={handlePageChange}
                    />
                )}
            </div>
        );
    }

    return (
        <div>
            <div id="product-list-top"></div>
            <div className="space-y-4">
                {paginatedProducts.map(product => (
                    <ProductListItem key={product.id} product={product} />
                ))}
            </div>

            {pagination && (
                <Pagination
                    currentPage={currentPage}
                    totalPages={totalPages}
                    onPageChange={handlePageChange}
                />
            )}
        </div>
    );
});

ProductList.displayName = 'ProductList';

export default ProductList;