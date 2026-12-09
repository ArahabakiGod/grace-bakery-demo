import React, { useState, useEffect } from 'react';
import {
    FormControl,
    InputLabel,
    Select,
    MenuItem,
    TextField,
    Button,
    Box,
    Typography,
    IconButton,
    Chip,
    Drawer,
    Divider
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import FilterListIcon from '@mui/icons-material/FilterList';
import SortIcon from '@mui/icons-material/Sort';
import CloseIcon from '@mui/icons-material/Close';
import { adminService } from '../../api/services';
import { useTranslation } from 'react-i18next';

const FilterBar = ({
    onFilter,
    onSort,
    onSearch,
    categoryId,
    sortOptions = [
        { value: 'priceAsc', label: 'Цена (по возрастанию)' },
        { value: 'priceDesc', label: 'Цена (по убыванию)' },
        { value: 'nameAsc', label: 'Название (А-Я)' },
        { value: 'nameDesc', label: 'Название (Я-А)' }
    ]
}) => {
    const { t, i18n } = useTranslation();
    const currentLanguage = i18n.language || 'ru';
    const titleField = currentLanguage === 'de' ? 'title_de' : 'title_ru';

    const [searchTerm, setSearchTerm] = useState('');
    const [selectedFilters, setSelectedFilters] = useState({});
    const [selectedIngredients, setSelectedIngredients] = useState([]);
    const [selectedOptions, setSelectedOptions] = useState([]);
    const [sortOption, setSortOption] = useState('');

    const [drawerOpen, setDrawerOpen] = useState(false);
    const [activeFiltersCount, setActiveFiltersCount] = useState(0);

    const [filters, setFilters] = useState([]);
    const [ingredients, setIngredients] = useState([]);
    const [options, setOptions] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchFilterData = async () => {
            setLoading(true);
            try {
                const [filtersData, ingredientsData, optionsData] = await Promise.all([
                    adminService.getFilters(),
                    adminService.getIngredients(),
                    adminService.getOptions()
                ]);

                setFilters(filtersData);
                setIngredients(ingredientsData);
                setOptions(optionsData);
                setError(null);
            } catch (err) {
                console.error('Ошибка при загрузке фильтров:', err);
                setError('Не удалось загрузить фильтры');
            } finally {
                setLoading(false);
            }
        };

        fetchFilterData();
    }, []);

    useEffect(() => {
        let count = 0;

        count += Object.values(selectedFilters).filter(Boolean).length;

        count += selectedIngredients.length;

        count += selectedOptions.length;

        if (sortOption) count += 1;

        setActiveFiltersCount(count);
    }, [selectedFilters, selectedIngredients, selectedOptions, sortOption]);

    const handleSearchChange = (e) => {
        setSearchTerm(e.target.value);
    };

    const handleSearchSubmit = () => {
        onSearch && onSearch(searchTerm);
    };

    const handleClearSearch = () => {
        setSearchTerm('');
        onSearch && onSearch('');
    };

    const handleFilterChange = (filterId, value) => {
        const newFilters = {
            ...selectedFilters,
            [filterId]: value
        };
        setSelectedFilters(newFilters);

        applyFilters(newFilters, selectedIngredients, selectedOptions, sortOption);
    };

    const handleIngredientChange = (ingredientId) => {
        const newSelectedIngredients = selectedIngredients.includes(ingredientId)
            ? selectedIngredients.filter(id => id !== ingredientId)
            : [...selectedIngredients, ingredientId];

        setSelectedIngredients(newSelectedIngredients);

        applyFilters(selectedFilters, newSelectedIngredients, selectedOptions, sortOption);
    };

    const handleOptionChange = (optionId) => {
        const newSelectedOptions = selectedOptions.includes(optionId)
            ? selectedOptions.filter(id => id !== optionId)
            : [...selectedOptions, optionId];

        setSelectedOptions(newSelectedOptions);

        applyFilters(selectedFilters, selectedIngredients, newSelectedOptions, sortOption);
    };

    const handleSortChange = (e) => {
        const value = e.target.value;
        setSortOption(value);

        applyFilters(selectedFilters, selectedIngredients, selectedOptions, value);
    };

    const applyFilters = (filters, ingredients, options, sort) => {
        const filterData = {
            filters: filters,
            ingredients: ingredients,
            options: options,
            sort: sort
        };

        onFilter && onFilter(filterData);
        onSort && onSort(sort);
    };

    const handleResetFilters = () => {
        setSelectedFilters({});
        setSelectedIngredients([]);
        setSelectedOptions([]);
        setSortOption('');

        applyFilters({}, [], [], '');
    };

    const toggleDrawer = (open) => (event) => {
        if (
            event.type === 'keydown' &&
            (event.key === 'Tab' || event.key === 'Shift')
        ) {
            return;
        }

        setDrawerOpen(open);
    };

    return (
        <div className="mb-6">
            <div className="flex items-center mb-4">
                <div className="flex-1 mr-2 relative">
                    <TextField
                        fullWidth
                        variant="outlined"
                        size="small"
                        placeholder={t('catalog.searchPlaceholder', 'Поиск товаров...')}
                        value={searchTerm}
                        onChange={handleSearchChange}
                        onKeyPress={(e) => e.key === 'Enter' && handleSearchSubmit()}
                        InputProps={{
                            endAdornment: searchTerm && (
                                <IconButton
                                    size="small"
                                    onClick={handleClearSearch}
                                    className="absolute right-10 top-1/2 transform -translate-y-1/2"
                                >
                                    <CloseIcon fontSize="small" />
                                </IconButton>
                            )
                        }}
                        className="bg-white"
                    />
                </div>

                <Button
                    variant="contained"
                    color="primary"
                    onClick={handleSearchSubmit}
                    startIcon={<SearchIcon />}
                    size="medium"
                >
                    {t('catalog.search', 'Искать')}
                </Button>

                <Button
                    variant="outlined"
                    color="primary"
                    onClick={toggleDrawer(true)}
                    startIcon={<FilterListIcon />}
                    className="ml-2"
                    endIcon={activeFiltersCount > 0 && (
                        <Chip
                            size="small"
                            label={activeFiltersCount}
                            color="primary"
                            className="ml-1"
                        />
                    )}
                >
                    {t('catalog.filters', 'Фильтры')}
                </Button>
            </div>

            {activeFiltersCount > 0 && (
                <div className="flex flex-wrap gap-2 mb-4">
                    {Object.entries(selectedFilters).map(([filterId, value]) => {
                        if (!value) return null;

                        const filter = filters.find(f => f.id === parseInt(filterId));
                        if (!filter) return null;

                        return (
                            <Chip
                                key={`filter-${filterId}`}
                                label={`${filter[titleField]}: ${value}`}
                                onDelete={() => handleFilterChange(filterId, '')}
                                color="primary"
                                variant="outlined"
                                size="small"
                            />
                        );
                    })}

                    {selectedIngredients.map(ingredientId => {
                        const ingredient = ingredients.find(i => i.id === ingredientId);
                        if (!ingredient) return null;

                        return (
                            <Chip
                                key={`ingredient-${ingredientId}`}
                                label={ingredient[titleField]}
                                onDelete={() => handleIngredientChange(ingredientId)}
                                color="secondary"
                                variant="outlined"
                                size="small"
                            />
                        );
                    })}

                    {selectedOptions.map(optionId => {
                        const option = options.find(o => o.id === optionId);
                        if (!option) return null;

                        return (
                            <Chip
                                key={`option-${optionId}`}
                                label={option[titleField]}
                                onDelete={() => handleOptionChange(optionId)}
                                color="info"
                                variant="outlined"
                                size="small"
                            />
                        );
                    })}

                    {sortOption && (
                        <Chip
                            label={`${t('catalog.sortedBy', 'Сортировка')}: ${sortOptions.find(opt => opt.value === sortOption)?.label
                                }`}
                            onDelete={() => handleSortChange({ target: { value: '' } })}
                            color="default"
                            variant="outlined"
                            size="small"
                        />
                    )}

                    <Chip
                        label={t('catalog.resetAll', 'Сбросить все')}
                        onDelete={handleResetFilters}
                        color="error"
                        deleteIcon={<CloseIcon />}
                        size="small"
                    />
                </div>
            )}

            <Drawer
                anchor="right"
                open={drawerOpen}
                onClose={toggleDrawer(false)}
            >
                <Box
                    sx={{ width: 320 }}
                    role="presentation"
                    className="p-4"
                >
                    <div className="flex justify-between items-center mb-4">
                        <Typography variant="h6">
                            {t('catalog.filtersAndSort', 'Фильтры и сортировка')}
                        </Typography>
                        <IconButton onClick={toggleDrawer(false)}>
                            <CloseIcon />
                        </IconButton>
                    </div>

                    <Divider className="mb-4" />

                    <Typography variant="subtitle1" className="mb-2 font-medium">
                        {t('catalog.sortBy', 'Сортировать по')}
                    </Typography>

                    <FormControl fullWidth variant="outlined" className="mb-4" size="small">
                        <Select
                            value={sortOption}
                            onChange={handleSortChange}
                            displayEmpty
                            startAdornment={<SortIcon className="mr-2" fontSize="small" />}
                        >
                            <MenuItem value="">
                                <em>{t('catalog.default', 'По умолчанию')}</em>
                            </MenuItem>
                            {sortOptions.map(option => (
                                <MenuItem key={option.value} value={option.value}>
                                    {option.label}
                                </MenuItem>
                            ))}
                        </Select>
                    </FormControl>

                    <Divider className="my-4" />

                    <Typography variant="subtitle1" className="mb-2 font-medium">
                        {t('catalog.ingredients', 'Начинки')}
                    </Typography>

                    <div className="flex flex-wrap gap-2 mb-4">
                        {ingredients.map(ingredient => (
                            <Chip
                                key={`ingredient-${ingredient.id}`}
                                label={ingredient[titleField]}
                                onClick={() => handleIngredientChange(ingredient.id)}
                                color={selectedIngredients.includes(ingredient.id) ? "secondary" : "default"}
                                variant={selectedIngredients.includes(ingredient.id) ? "filled" : "outlined"}
                            />
                        ))}

                        {ingredients.length === 0 && (
                            <Typography variant="body2" color="textSecondary">
                                {loading ? 'Загрузка...' : 'Нет доступных начинок'}
                            </Typography>
                        )}
                    </div>

                    <Divider className="my-4" />

                    <Typography variant="subtitle1" className="mb-2 font-medium">
                        {t('catalog.additionalOptions', 'Дополнительные опции')}
                    </Typography>

                    <div className="flex flex-wrap gap-2 mb-4">
                        {options.map(option => (
                            <Chip
                                key={`option-${option.id}`}
                                label={option[titleField]}
                                onClick={() => handleOptionChange(option.id)}
                                color={selectedOptions.includes(option.id) ? "info" : "default"}
                                variant={selectedOptions.includes(option.id) ? "filled" : "outlined"}
                            />
                        ))}

                        {options.length === 0 && (
                            <Typography variant="body2" color="textSecondary">
                                {loading ? 'Загрузка...' : 'Нет доступных опций'}
                            </Typography>
                        )}
                    </div>

                    <Divider className="my-4" />

                    <Typography variant="subtitle1" className="mb-2 font-medium">
                        {t('catalog.filters', 'Фильтры')}
                    </Typography>

                    {filters.map(filter => (
                        <FormControl
                            key={`filter-${filter.id}`}
                            fullWidth
                            variant="outlined"
                            className="mb-3"
                            size="small"
                        >
                            <InputLabel>{filter[titleField]}</InputLabel>
                            <Select
                                value={selectedFilters[filter.id] || ''}
                                onChange={(e) => handleFilterChange(filter.id, e.target.value)}
                                label={filter[titleField]}
                            >
                                <MenuItem value="">
                                    <em>{t('catalog.all', 'Все')}</em>
                                </MenuItem>
                            </Select>
                        </FormControl>
                    ))}

                    {filters.length === 0 && (
                        <Typography variant="body2" color="textSecondary" className="mb-4">
                            {loading ? 'Загрузка...' : 'Нет доступных фильтров'}
                        </Typography>
                    )}

                    <Divider className="my-4" />

                    <div className="flex justify-between mt-4">
                        <Button
                            variant="outlined"
                            color="error"
                            onClick={handleResetFilters}
                        >
                            {t('catalog.resetAll', 'Сбросить все')}
                        </Button>

                        <Button
                            variant="contained"
                            color="primary"
                            onClick={toggleDrawer(false)}
                        >
                            {t('catalog.apply', 'Применить')}
                            {activeFiltersCount > 0 && ` (${activeFiltersCount})`}
                        </Button>
                    </div>
                </Box>
            </Drawer>
        </div>
    );
};

export default FilterBar;