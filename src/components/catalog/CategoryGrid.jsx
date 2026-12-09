import React from 'react';
import CategoryItem from './CategoryItem';

const CategoryGrid = ({ categories, selectedCategoryId, onCategorySelect }) => {
    if (!categories || categories.length === 0) {
        return <div className="text-gray-500">Категории не найдены</div>;
    }

    return (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {categories.map(category => (
                <CategoryItem
                    key={category.id}
                    category={category}
                    isSelected={category.id === selectedCategoryId}
                    onSelect={() => onCategorySelect(category)}
                />
            ))}
        </div>
    );
};

export default CategoryGrid;