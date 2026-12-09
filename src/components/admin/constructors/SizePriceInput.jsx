import React, { useEffect, useState } from 'react';
import { Button } from '@mui/material';
import { adminService } from '../../../api/services';

function SizePriceInput({
    index,
    formik,
    handleDelete,
}) {
    const [availableSizes, setAvailableSizes] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const [priceValue, setPriceValue] = useState('');
    const [sizeValue, setSizeValue] = useState('');

    useEffect(() => {
        const fetchSizes = async () => {
            try {
                setLoading(true);
                const data = await adminService.getSizes();
                setAvailableSizes(data);
                setError(null);
            } catch (error) {
                console.error('Ошибка при запросе доступных размеров:', error);
                setError(error.apiError?.message || 'Не удалось загрузить доступные размеры');
            } finally {
                setLoading(false);
            }
        };

        fetchSizes();
    }, []);

    useEffect(() => {
        const item = formik.values.sizeprices[index];
        if (item) {
            if (item.price !== undefined) {
                setPriceValue(String(item.price));
            }
            if (item.sizeid !== undefined) {
                setSizeValue(String(item.sizeid));
            }
        }
    }, [formik.values.sizeprices, index]);

    const handlePriceChange = (e) => {
        const value = e.target.value;
        setPriceValue(value);
        formik.setFieldValue(`sizeprices.${index}.price`, value);
    };

    const handleSizeChange = (e) => {
        const value = e.target.value;
        setSizeValue(value);
        formik.setFieldValue(`sizeprices.${index}.sizeid`, value);
    };

    return (
        <div className="flex items-center my-2">
            <select
                value={sizeValue}
                onChange={handleSizeChange}
                className="input-txt mr-2 my-0"
                disabled={loading}
            >
                <option value="">Выберите размер</option>
                {availableSizes.map((size) => (
                    <option key={size.id} value={size.id}>
                        {`${size.title_ru} - ${size.mass} - ${size.persons} чел.`}
                    </option>
                ))}
            </select>
            -
            <input
                type="number"
                autoComplete="off"
                value={priceValue}
                onChange={handlePriceChange}
                placeholder="Цена"
                className="input-txt mx-2 my-0"
            />
            <Button
                variant="contained"
                color="error"
                onClick={() => handleDelete(index)}
                sx={{ flexGrow: 1, marginRight: 0, marginTop: 0, minWidth: "10%" }}
                disabled={loading}
            >
                Удалить
            </Button>
            {error && <p className="text-red text-sm">{error}</p>}
        </div>
    );
}

export default SizePriceInput;