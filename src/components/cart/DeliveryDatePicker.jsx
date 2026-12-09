import React, { useState, useEffect } from 'react';
import {
    FormControl,
    FormHelperText,
    Typography
} from '@mui/material';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { ruRU, enUS, deDE } from '@mui/x-date-pickers/locales';
import { useTranslation } from 'react-i18next';
import { closedDateService } from '../../api/services';

const DeliveryDatePicker = ({ value, onChange, error }) => {
    const { t, i18n } = useTranslation();
    const [closedDates, setClosedDates] = useState([]);
    const [loading, setLoading] = useState(true);

    const localeMap = {
        'ru': ruRU,
        'de': deDE,
        'en': enUS
    };
    const locale = localeMap[i18n.language] || ruRU;

    useEffect(() => {
        const fetchClosedDates = async () => {
            try {
                setLoading(true);
                const data = await closedDateService.getAll();
                setClosedDates(data);
            } catch (err) {
                console.error('Ошибка при загрузке закрытых дат:', err);
            } finally {
                setLoading(false);
            }
        };

        fetchClosedDates();
    }, []);

    const isDateClosed = (date) => {
        if (!closedDates || closedDates.length === 0) return false;

        return closedDates.some(closedDate => {
            const closedDateTime = new Date(closedDate.date);
            return (
                date.getFullYear() === closedDateTime.getFullYear() &&
                date.getMonth() === closedDateTime.getMonth() &&
                date.getDate() === closedDateTime.getDate()
            );
        });
    };

    const shouldDisableDate = (date) => {
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        if (date < today) return true;

        return isDateClosed(date);
    };

    return (
        <FormControl fullWidth error={!!error}>
            <LocalizationProvider dateAdapter={AdapterDateFns} adapterLocale={locale}>
                <DatePicker
                    label={t('checkout.deliveryDate', 'Дата доставки')}
                    value={value}
                    onChange={onChange}
                    shouldDisableDate={shouldDisableDate}
                    slotProps={{
                        textField: {
                            fullWidth: true,
                            variant: 'outlined',
                            error: !!error,
                            helperText: error
                        }
                    }}
                    minDate={new Date(new Date().setDate(new Date().getDate() + 1))}
                />
            </LocalizationProvider>

            {loading && (
                <FormHelperText>
                    {t('checkout.loadingClosedDates', 'Загрузка доступных дат...')}
                </FormHelperText>
            )}

            <Typography variant="caption" color="text.secondary" sx={{ mt: 1 }}>
                {t('checkout.deliveryDateInfo', 'Доставка возможна только на следующий день или позднее.')}
            </Typography>
        </FormControl>
    );
};

export default DeliveryDatePicker;