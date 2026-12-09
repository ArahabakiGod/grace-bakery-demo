import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Typography, Divider } from '@mui/material';
import { useTranslation } from 'react-i18next';
import Loading from '../Loading';
import { categoryService, productService } from '../../api/services';
import CategoryGrid from './CategoryGrid';
import ProductList from './ProductList';
import FilterBar from './FilterBar';
import Pagination from './Pagination';

const Catalog = () => {
    const { t, i18n } = useTranslation();
    const currentLanguage = i18n.language || 'ru';

    const [categories, setCategories] = useState([]);
    const [allProducts, setAllProducts] = useState([]);
    const [filteredProducts, setFilteredProducts] = useState([]);
    const [selectedCategory, setSelectedCategory] = useState(null);

    const [searchTerm, setSearchTerm] = useState('');
    const [filterData, setFilterData] = useState({
        filters: {},
        ingredients: [],
        options: [],
        sort: ''
    });

    const [loading, setLoading] = useState(true);
    const [productsLoading, setProductsLoading] = useState(false);
    const [error, setError] = useState(null);

    const [currentPage, setCurrentPage] = useState(1);
    const [itemsPerPage] = useState(8);
    const [paginatedProducts, setPaginatedProducts] = useState([]);

    useEffect(() => {
        const fetchCategories = async () => {
            setLoading(true);
            try {
                const data = await categoryService.getBySection(1, true);
                setCategories(data);
                setError(null);
            } catch (error) {
                console.error('Ошибка при загрузке категорий:', error);
                setError('Ошибка при загрузке категорий');
            } finally {
                setLoading(false);
            }
        };

        fetchCategories();
    }, []);

    const handleCategorySelect = useCallback(async (category) => {
        setSelectedCategory(category);
        setProductsLoading(true);

        setSearchTerm('');
        setFilterData({
            filters: {},
            ingredients: [],
            options: [],
            sort: ''
        });
        setCurrentPage(1);

        try {
            const data = await productService.getByCategory(category.id);
            setAllProducts(data);
            setFilteredProducts(data);
            setError(null);
        } catch (error) {
            console.error('Ошибка при загрузке продуктов:', error);
            setError('Ошибка при загрузке продуктов');
            setAllProducts([]);
            setFilteredProducts([]);
        } finally {
            setProductsLoading(false);
        }
    }, []);

    const handleSearch = useCallback((term) => {
        setSearchTerm(term);
        setCurrentPage(1);
    }, []);

    const handleFilter = useCallback((newFilterData) => {
        setFilterData(newFilterData);
        setCurrentPage(1);
    }, []);

    const handlePageChange = useCallback((page) => {
        setCurrentPage(page);
    }, []);

    useEffect(() => {
        if (!allProducts.length || !selectedCategory) {
            return;
        }

        let result = [...allProducts];

        if (searchTerm) {
            const term = searchTerm.toLowerCase();
            const titleField = currentLanguage === 'de' ? 'title_de' : 'title_ru';
            const descriptionField = currentLanguage === 'de' ? 'description_de' : 'description_ru';

            result = result.filter(product =>
                (product[titleField]?.toLowerCase().includes(term)) ||
                (product[descriptionField]?.toLowerCase().includes(term))
            );
        }

        if (filterData.ingredients.length > 0) {
            result = result.filter(product => {
                if (!product.ingredients || !Array.isArray(product.ingredients)) return false;

                return product.ingredients.some(ingredient =>
                    filterData.ingredients.includes(ingredient.id)
                );
            });
        }

        if (filterData.options.length > 0) {
            result = result.filter(product => {
                if (!product.bakeryoptionals || !Array.isArray(product.bakeryoptionals)) return false;

                return product.bakeryoptionals.some(option =>
                    filterData.options.includes(option.id)
                );
            });
        }

        if (Object.keys(filterData.filters).length > 0) {
            result = result.filter(product => {
                if (!product.filters || !Array.isArray(product.filters)) return false;

                for (const [filterId, value] of Object.entries(filterData.filters)) {
                    if (!value) continue; 
                    const hasFilter = product.filters.some(filter =>
                        filter.id === parseInt(filterId)
                    );

                    if (!hasFilter) return false;
                }

                return true;
            });
        }

        if (filterData.sort) {
            const titleField = currentLanguage === 'de' ? 'title_de' : 'title_ru';

            switch (filterData.sort) {
                case 'priceAsc':
                    result.sort((a, b) => {
                        const priceA = a.sizeprices && a.sizeprices.length > 0
                            ? Math.min(...a.sizeprices.map(sp => parseFloat(sp.price) || 0))
                            : 0;
                        const priceB = b.sizeprices && b.sizeprices.length > 0
                            ? Math.min(...b.sizeprices.map(sp => parseFloat(sp.price) || 0))
                            : 0;
                        return priceA - priceB;
                    });
                    break;

                case 'priceDesc':
                    result.sort((a, b) => {
                        const priceA = a.sizeprices && a.sizeprices.length > 0
                            ? Math.min(...a.sizeprices.map(sp => parseFloat(sp.price) || 0))
                            : 0;
                        const priceB = b.sizeprices && b.sizeprices.length > 0
                            ? Math.min(...b.sizeprices.map(sp => parseFloat(sp.price) || 0))
                            : 0;
                        return priceB - priceA;
                    });
                    break;

                case 'nameAsc':
                    result.sort((a, b) => {
                        return (a[titleField] || '').localeCompare(b[titleField] || '');
                    });
                    break;

                case 'nameDesc':
                    result.sort((a, b) => {
                        return (b[titleField] || '').localeCompare(a[titleField] || '');
                    });
                    break;

                default:
                    break;
            }
        }

        setFilteredProducts(result);
    }, [allProducts, searchTerm, filterData, selectedCategory, currentLanguage]);

    useEffect(() => {
        const startIndex = (currentPage - 1) * itemsPerPage;
        const endIndex = startIndex + itemsPerPage;
        setPaginatedProducts(filteredProducts.slice(startIndex, endIndex));
    }, [filteredProducts, currentPage, itemsPerPage]);

    const sortOptions = useMemo(() => {
        return [
            { value: 'priceAsc', label: t('catalog.sort.priceAsc', 'Цена (по возрастанию)') },
            { value: 'priceDesc', label: t('catalog.sort.priceDesc', 'Цена (по убыванию)') },
            { value: 'nameAsc', label: t('catalog.sort.nameAsc', 'Название (А-Я)') },
            { value: 'nameDesc', label: t('catalog.sort.nameDesc', 'Название (Я-А)') }
        ];
    }, [t]);

    const totalPages = Math.ceil(filteredProducts.length / itemsPerPage);

    if (loading && categories.length === 0) {
        return <Loading />;
    }

    return (
        <div className="p-3 max-w-screen-xl mx-auto">
            <Typography variant="h4" gutterBottom align="center" className="text-beige-dark mb-6">
                {t('navItems.catalog')}
            </Typography>

            <div className="mb-8">
                <Typography variant="h5" gutterBottom className="text-beige mb-3">
                    {t('catalog.categories', 'Категории')}
                </Typography>

                <CategoryGrid
                    categories={categories}
                    selectedCategoryId={selectedCategory?.id}
                    onCategorySelect={handleCategorySelect}
                />
            </div>

            {selectedCategory && (
                <div className="mt-8">
                    <Divider className="mb-6" />
                    <Typography variant="h5" gutterBottom className="text-beige mb-4">
                        {currentLanguage === 'de'
                            ? selectedCategory.title_de || selectedCategory.title_ru
                            : selectedCategory.title_ru || selectedCategory.title_de}
                    </Typography>

                    <FilterBar
                        onSearch={handleSearch}
                        onFilter={handleFilter}
                        categoryId={selectedCategory.id}
                        sortOptions={sortOptions}
                    />

                    {!productsLoading && (
                        <Typography variant="body2" className="mb-4 text-gray-600">
                            {t('catalog.foundProducts', 'Найдено товаров')}: {filteredProducts.length}
                        </Typography>
                    )}

                    <div id="product-list-top"></div>
                    <ProductList
                        products={paginatedProducts}
                        loading={productsLoading}
                        error={error}
                    />

                    {totalPages > 1 && (
                        <Pagination
                            currentPage={currentPage}
                            totalPages={totalPages}
                            onPageChange={handlePageChange}
                        />
                    )}
                </div>
            )}
        </div>
    );
};

export default Catalog;