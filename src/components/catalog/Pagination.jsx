import React from 'react';
import { Pagination as MUIPagination } from '@mui/material';

const Pagination = ({
    currentPage,
    totalPages,
    onPageChange,
    siblingCount = 1
}) => {
    const handleChange = (event, newPage) => {
        if (onPageChange) {
            onPageChange(newPage);

            window.scrollTo({
                top: document.getElementById('product-list-top')?.offsetTop - 100 || 0,
                behavior: 'smooth'
            });
        }
    };

    if (totalPages <= 1) {
        return null;
    }

    return (
        <div className="flex justify-center my-6">
            <MUIPagination
                count={totalPages}
                page={currentPage}
                onChange={handleChange}
                color="primary"
                size="large"
                showFirstButton
                showLastButton
                siblingCount={siblingCount}
                className="bg-white rounded-md shadow p-2"
            />
        </div>
    );
};

export default Pagination;