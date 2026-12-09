import React, { useState } from 'react';
import {
    Paper,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    TablePagination,
    Chip,
    IconButton,
    Box,
    Typography,
    TextField,
    InputAdornment,
    CircularProgress
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import RefreshIcon from '@mui/icons-material/Refresh';
import VisibilityIcon from '@mui/icons-material/Visibility';
import { ORDER_STATUSES } from '../../../utils/constants';

const OrderList = ({ orders, onOrderSelect, loading, onRefresh }) => {
    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(10);
    const [searchTerm, setSearchTerm] = useState('');

    const handleChangePage = (event, newPage) => {
        setPage(newPage);
    };

    const handleChangeRowsPerPage = (event) => {
        setRowsPerPage(parseInt(event.target.value, 10));
        setPage(0);
    };

    const handleSearchChange = (event) => {
        setSearchTerm(event.target.value);
        setPage(0);
    };

    const getStatusColor = (status) => {
        if (!status) return 'default';

        switch (status) {
            case ORDER_STATUSES.CREATED:
                return 'info';
            case ORDER_STATUSES.VIEWED:
            case ORDER_STATUSES.AGREED:
                return 'secondary';
            case ORDER_STATUSES.PAYED:
            case ORDER_STATUSES.IN_WORK:
            case ORDER_STATUSES.READY:
            case ORDER_STATUSES.IN_DELIVERY:
                return 'primary';
            case ORDER_STATUSES.HAND_OVER:
            case ORDER_STATUSES.FINISHED:
                return 'success';
            case ORDER_STATUSES.HAS_PROBLEM:
                return 'warning';
            case ORDER_STATUSES.CANCELED_BY_USER:
            case ORDER_STATUSES.CANCELED_BY_ADMIN:
                return 'error';
            default:
                return 'default';
        }
    };

    const getStatusLabel = (status) => {
        if (!status) return 'Неизвестно';

        switch (status) {
            case ORDER_STATUSES.CREATED:
                return 'Новый';
            case ORDER_STATUSES.VIEWED:
                return 'Просмотрен';
            case ORDER_STATUSES.AGREED:
                return 'Согласован';
            case ORDER_STATUSES.PAYED:
                return 'Оплачен';
            case ORDER_STATUSES.IN_WORK:
                return 'В работе';
            case ORDER_STATUSES.READY:
                return 'Готов';
            case ORDER_STATUSES.IN_DELIVERY:
                return 'В доставке';
            case ORDER_STATUSES.HAND_OVER:
                return 'Передан клиенту';
            case ORDER_STATUSES.FINISHED:
                return 'Завершен';
            case ORDER_STATUSES.HAS_PROBLEM:
                return 'Есть проблема';
            case ORDER_STATUSES.PROBLEM_SOLVED:
                return 'Проблема решена';
            case ORDER_STATUSES.CANCELED_BY_USER:
                return 'Отменен клиентом';
            case ORDER_STATUSES.CANCELED_BY_ADMIN:
                return 'Отменен админом';
            default:
                return status;
        }
    };

    const filteredOrders = (orders || []).filter(
        (order) => {
            if (!order) return false;

            const id = order.id ? order.id.toString() : '';
            const customer = order.user?.firstName || '';
            const phone = order.user?.phone || '';

            const searchLower = searchTerm.toLowerCase();

            return id.includes(searchTerm) ||
                customer.toLowerCase().includes(searchLower) ||
                phone.includes(searchTerm);
        }
    );

    const paginatedOrders = filteredOrders.slice(
        page * rowsPerPage,
        page * rowsPerPage + rowsPerPage
    );

    return (
        <Paper>
            <Box sx={{ p: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <TextField
                    variant="outlined"
                    placeholder="Поиск по ID, имени или телефону"
                    size="small"
                    value={searchTerm}
                    onChange={handleSearchChange}
                    InputProps={{
                        startAdornment: (
                            <InputAdornment position="start">
                                <SearchIcon />
                            </InputAdornment>
                        ),
                    }}
                    sx={{ width: 300 }}
                />
                <IconButton onClick={onRefresh} disabled={loading}>
                    {loading ? <CircularProgress size={24} /> : <RefreshIcon />}
                </IconButton>
            </Box>

            {filteredOrders.length === 0 ? (
                <Box sx={{ p: 3, textAlign: 'center' }}>
                    <Typography variant="body1" color="textSecondary">
                        Заказы не найдены
                    </Typography>
                </Box>
            ) : (
                <>
                    <TableContainer>
                        <Table>
                            <TableHead>
                                <TableRow>
                                    <TableCell>ID</TableCell>
                                    <TableCell>Клиент</TableCell>
                                    <TableCell>Телефон</TableCell>
                                    <TableCell>Дата</TableCell>
                                    <TableCell>Сумма</TableCell>
                                    <TableCell>Статус</TableCell>
                                    <TableCell>Действия</TableCell>
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {paginatedOrders.map((order) => (
                                    <TableRow key={order.id || `row-${Math.random()}`} hover>
                                        <TableCell>{order.id || 'Н/Д'}</TableCell>
                                        <TableCell>{order.user?.firstName || 'Н/Д'}</TableCell>
                                        <TableCell>{order.user?.phone || 'Н/Д'}</TableCell>
                                        <TableCell>
                                            {order.date ?
                                                `${new Date(order.date).toLocaleDateString()} ${new Date(order.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`
                                                : 'Н/Д'}
                                        </TableCell>
                                        <TableCell>{order.total ? `${order.total.toFixed(2)}€` : 'Н/Д'}</TableCell>
                                        <TableCell>
                                            <Chip
                                                label={getStatusLabel(order.orderstatus?.status || 'Н/Д')}
                                                color={getStatusColor(order.orderstatus?.status)}
                                                size="small"
                                            />
                                        </TableCell>
                                        <TableCell>
                                            <IconButton
                                                size="small"
                                                onClick={() => onOrderSelect(order)}
                                            >
                                                <VisibilityIcon />
                                            </IconButton>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </TableContainer>
                    <TablePagination
                        rowsPerPageOptions={[5, 10, 25]}
                        component="div"
                        count={filteredOrders.length}
                        rowsPerPage={rowsPerPage}
                        page={page}
                        onPageChange={handleChangePage}
                        onRowsPerPageChange={handleChangeRowsPerPage}
                        labelRowsPerPage="Строк на страницу:"
                        labelDisplayedRows={({ from, to, count }) =>
                            `${from}–${to} из ${count}`
                        }
                    />
                </>
            )}
        </Paper>
    );
};

export default OrderList;