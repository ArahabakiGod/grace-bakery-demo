import React, { useState, useEffect } from 'react';
import {
    Paper,
    Typography,
    Box,
    Button,
    Snackbar,
    Alert,
    CircularProgress,
    Popover
} from '@mui/material';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { ru } from 'date-fns/locale';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { DateCalendar } from '@mui/x-date-pickers/DateCalendar';
import { PickersDay } from '@mui/x-date-pickers/PickersDay';
import { format, isSameDay, isToday, isWithinInterval, addMonths } from 'date-fns';
import LockIcon from '@mui/icons-material/Lock';
import LockOpenIcon from '@mui/icons-material/LockOpen';
import { closedDateService } from '../../../api/services';

const CustomPickersDay = (props) => {
    const {
        day,
        selectedDay,
        closedDates,
        startOfMonth,
        endOfMonth,
        outsideCurrentMonth,
        ...other
    } = props;

    const isDateClosed = closedDates.some(closedDate =>
        isSameDay(new Date(closedDate.date), day)
    );

    const dayIsClosed = isDateClosed;
    const dayIsToday = isToday(day);
    const dayIsInCurrentMonth = isWithinInterval(day, { start: startOfMonth, end: endOfMonth }) && !outsideCurrentMonth;

    const closedDayStyle = {
        backgroundColor: dayIsClosed ? '#ffcdd2' : 'inherit',
        color: dayIsClosed ? '#d32f2f' : (dayIsToday ? '#1976d2' : 'inherit'),
        position: 'relative'
    };

    return (
        <div style={{ position: 'relative' }}>
            <PickersDay
                {...other}
                day={day}
                selected={isSameDay(day, selectedDay)}
                outsideCurrentMonth={outsideCurrentMonth}
                style={closedDayStyle}
            />
            {dayIsClosed && dayIsInCurrentMonth && (
                <LockIcon
                    color="error"
                    fontSize="small"
                    style={{
                        position: 'absolute',
                        bottom: -4,
                        right: -4,
                        width: '16px',
                        height: '16px',
                        backgroundColor: '#fff',
                        borderRadius: '50%',
                        padding: '1px'
                    }}
                />
            )}
        </div>
    );
};

const ClosedDatesCalendar = () => {
    const [selectedDate, setSelectedDate] = useState(new Date());
    const [closedDates, setClosedDates] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [actionType, setActionType] = useState('close');
    const [snackbar, setSnackbar] = useState({
        open: false,
        message: '',
        severity: 'success'
    });
    const [popoverAnchorEl, setPopoverAnchorEl] = useState(null);
    const [popoverDate, setPopoverDate] = useState(null);

    const startOfMonth = new Date(selectedDate.getFullYear(), selectedDate.getMonth(), 1);
    const endOfMonth = new Date(selectedDate.getFullYear(), selectedDate.getMonth() + 1, 0);

    const loadClosedDates = async () => {
        try {
            setLoading(true);
            const data = await closedDateService.getAll();

            const formattedData = data.map(date => ({
                ...date,
                dateObj: new Date(date.date)
            }));

            setClosedDates(formattedData);
            setError(null);
        } catch (err) {
            console.error('Ошибка при загрузке закрытых дат:', err);
            setError(err.message || 'Не удалось загрузить закрытые даты');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadClosedDates();
    }, []);

    const handleDateChange = (date) => {
        setSelectedDate(date);

        const isDateClosed = closedDates.some(closedDate =>
            isSameDay(new Date(closedDate.date), date)
        );

        setActionType(isDateClosed ? 'open' : 'close');

        setPopoverAnchorEl(document.activeElement);
        setPopoverDate(date);
    };

    const handlePopoverClose = () => {
        setPopoverAnchorEl(null);
        setPopoverDate(null);
    };

    const handleDateStatusChange = async () => {
        if (!popoverDate) return;

        try {
            setLoading(true);

            if (actionType === 'close') {
                const closedDateData = {
                    date: popoverDate.getTime()
                };

                await closedDateService.create(closedDateData);

                setSnackbar({
                    open: true,
                    message: 'Дата успешно закрыта',
                    severity: 'success'
                });
            } else {
                const dateToOpen = closedDates.find(d =>
                    isSameDay(new Date(d.date), popoverDate)
                );

                if (dateToOpen?.id) {
                    await closedDateService.delete(dateToOpen.id);

                    setSnackbar({
                        open: true,
                        message: 'Дата успешно открыта',
                        severity: 'success'
                    });
                }
            }
            await loadClosedDates();

            handlePopoverClose();
        } catch (err) {
            console.error('Ошибка при изменении статуса даты:', err);
            setSnackbar({
                open: true,
                message: err.message || 'Ошибка при изменении статуса даты',
                severity: 'error'
            });
        } finally {
            setLoading(false);
        }
    };

    const handleCloseSnackbar = () => {
        setSnackbar(prev => ({ ...prev, open: false }));
    };

    return (
        <Paper sx={{ p: 3 }}>
            <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
                <Typography variant="h5">
                    Управление закрытыми датами
                </Typography>
            </Box>

            {loading && closedDates.length === 0 ? (
                <Box display="flex" justifyContent="center" py={4}>
                    <CircularProgress />
                </Box>
            ) : error ? (
                <Alert severity="error" sx={{ mb: 2 }}>
                    {error}
                </Alert>
            ) : (
                <Box>
                    <Box sx={{ display: 'flex', flexDirection: { xs: 'column', md: 'row' } }}>
                        <Box sx={{ flex: 1, minWidth: 320 }}>
                            <LocalizationProvider dateAdapter={AdapterDateFns} adapterLocale={ru}>
                                <DateCalendar
                                    value={selectedDate}
                                    onChange={handleDateChange}
                                    loading={loading}
                                    disablePast
                                    slots={{
                                        day: (props) => (
                                            <CustomPickersDay
                                                {...props}
                                                closedDates={closedDates}
                                                startOfMonth={startOfMonth}
                                                endOfMonth={endOfMonth}
                                            />
                                        )
                                    }}
                                />
                            </LocalizationProvider>
                        </Box>

                        <Box sx={{
                            flex: 1,
                            display: 'flex',
                            flexDirection: 'column',
                            justifyContent: 'flex-start',
                            p: 2,
                            ml: { md: 2 },
                            mt: { xs: 2, md: 0 },
                            border: '1px solid #e0e0e0',
                            borderRadius: 1
                        }}>
                            <Typography variant="h6" gutterBottom>
                                Обозначения
                            </Typography>

                            <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                                <Box sx={{
                                    width: 20,
                                    height: 20,
                                    backgroundColor: '#ffcdd2',
                                    borderRadius: '50%',
                                    mr: 1
                                }} />
                                <Typography>
                                    Закрытая дата
                                </Typography>
                            </Box>

                            <Typography variant="h6" sx={{ mt: 3, mb: 2 }}>
                                Инструкции
                            </Typography>

                            <Typography paragraph>
                                Выберите дату в календаре, чтобы закрыть или открыть её. Закрытые даты будут недоступны для заказа клиентам.
                            </Typography>
                        </Box>
                    </Box>

                    <Box sx={{ mt: 3, p: 2, border: '1px solid #e0e0e0', borderRadius: 1 }}>
                        <Typography variant="h6" gutterBottom>
                            Статистика
                        </Typography>

                        <Typography>
                            Всего закрытых дат: <strong>{closedDates.length}</strong>
                        </Typography>

                        <Typography>
                            Закрыто на следующий месяц: <strong>{
                                closedDates.filter(date =>
                                    isWithinInterval(new Date(date.date), {
                                        start: new Date(),
                                        end: addMonths(new Date(), 1)
                                    })
                                ).length
                            }</strong>
                        </Typography>
                    </Box>
                </Box>
            )}

            <Popover
                open={Boolean(popoverAnchorEl)}
                anchorEl={popoverAnchorEl}
                onClose={handlePopoverClose}
                anchorOrigin={{
                    vertical: 'bottom',
                    horizontal: 'center',
                }}
                transformOrigin={{
                    vertical: 'top',
                    horizontal: 'center',
                }}
            >
                <Box sx={{ p: 2 }}>
                    <Typography variant="subtitle1" gutterBottom>
                        {popoverDate && format(popoverDate, 'dd.MM.yyyy')}
                    </Typography>

                    <Button
                        variant="contained"
                        color={actionType === 'close' ? 'error' : 'primary'}
                        onClick={handleDateStatusChange}
                        startIcon={actionType === 'close' ? <LockIcon /> : <LockOpenIcon />}
                        fullWidth
                        sx={{ mt: 1 }}
                        disabled={loading}
                    >
                        {loading ? (
                            <CircularProgress size={24} color="inherit" />
                        ) : (
                            actionType === 'close' ? 'Закрыть дату' : 'Открыть дату'
                        )}
                    </Button>
                </Box>
            </Popover>

            <Snackbar
                open={snackbar.open}
                autoHideDuration={6000}
                onClose={handleCloseSnackbar}
                anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
            >
                <Alert
                    onClose={handleCloseSnackbar}
                    severity={snackbar.severity}
                    variant="filled"
                >
                    {snackbar.message}
                </Alert>
            </Snackbar>
        </Paper>
    );
};

export default ClosedDatesCalendar;