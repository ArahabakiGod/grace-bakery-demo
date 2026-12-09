import React, { useState } from 'react';
import {
    Box,
    Button,
    Typography,
    Menu,
    MenuItem,
    Paper,
    Chip,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogContentText,
    DialogActions,
    TextField
} from '@mui/material';
import ArrowDropDownIcon from '@mui/icons-material/ArrowDropDown';
import { ORDER_STATUSES } from '../../../utils/constants';

const OrderStatusChange = ({ currentStatus, onStatusChange }) => {
    const status = typeof currentStatus === 'object' && currentStatus
        ? currentStatus.status
        : (currentStatus || 'Created');
    const [anchorEl, setAnchorEl] = useState(null);
    const [confirmDialogOpen, setConfirmDialogOpen] = useState(false);
    const [selectedStatus, setSelectedStatus] = useState(null);
    const [comment, setComment] = useState('');

    const handleClick = (event) => {
        setAnchorEl(event.currentTarget);
    };

    const handleClose = () => {
        setAnchorEl(null);
    };

    const handleStatusSelect = (status) => {
        setSelectedStatus(status);
        setConfirmDialogOpen(true);
        handleClose();
    };

    const handleConfirmStatusChange = () => {
        if (selectedStatus) {
            const orderStatus = {
                status: selectedStatus,
                date: new Date().toISOString(),
                comment: comment || undefined
            };

            onStatusChange(orderStatus);
            setConfirmDialogOpen(false);
            setComment('');
        }
    };

    const handleCancelConfirm = () => {
        setConfirmDialogOpen(false);
        setSelectedStatus(null);
        setComment('');
    };

    const getNextPossibleStatuses = () => {
        switch (status) {
            case ORDER_STATUSES.CREATED:
                return [
                    ORDER_STATUSES.VIEWED,
                    ORDER_STATUSES.HAS_PROBLEM,
                    ORDER_STATUSES.CANCELED_BY_ADMIN
                ];
            case ORDER_STATUSES.VIEWED:
                return [
                    ORDER_STATUSES.AGREED,
                    ORDER_STATUSES.HAS_PROBLEM,
                    ORDER_STATUSES.CANCELED_BY_ADMIN
                ];
            case ORDER_STATUSES.AGREED:
                return [
                    ORDER_STATUSES.PAYED,
                    ORDER_STATUSES.HAS_PROBLEM,
                    ORDER_STATUSES.CANCELED_BY_ADMIN
                ];
            case ORDER_STATUSES.PAYED:
                return [
                    ORDER_STATUSES.IN_WORK,
                    ORDER_STATUSES.HAS_PROBLEM,
                    ORDER_STATUSES.CANCELED_BY_ADMIN
                ];
            case ORDER_STATUSES.IN_WORK:
                return [
                    ORDER_STATUSES.READY,
                    ORDER_STATUSES.HAS_PROBLEM,
                    ORDER_STATUSES.CANCELED_BY_ADMIN
                ];
            case ORDER_STATUSES.READY:
                return [
                    ORDER_STATUSES.IN_DELIVERY,
                    ORDER_STATUSES.HAND_OVER,
                    ORDER_STATUSES.HAS_PROBLEM,
                    ORDER_STATUSES.CANCELED_BY_ADMIN
                ];
            case ORDER_STATUSES.IN_DELIVERY:
                return [
                    ORDER_STATUSES.HAND_OVER,
                    ORDER_STATUSES.HAS_PROBLEM,
                    ORDER_STATUSES.CANCELED_BY_ADMIN
                ];
            case ORDER_STATUSES.HAND_OVER:
                return [ORDER_STATUSES.FINISHED];
            case ORDER_STATUSES.HAS_PROBLEM:
                return [
                    ORDER_STATUSES.PROBLEM_SOLVED,
                    ORDER_STATUSES.CANCELED_BY_ADMIN
                ];
            case ORDER_STATUSES.PROBLEM_SOLVED:
                return [
                    ORDER_STATUSES.VIEWED,
                    ORDER_STATUSES.AGREED,
                    ORDER_STATUSES.PAYED,
                    ORDER_STATUSES.IN_WORK,
                    ORDER_STATUSES.READY,
                    ORDER_STATUSES.IN_DELIVERY,
                    ORDER_STATUSES.HAND_OVER,
                    ORDER_STATUSES.CANCELED_BY_ADMIN
                ];
            case ORDER_STATUSES.CANCELED_BY_USER:
            case ORDER_STATUSES.CANCELED_BY_ADMIN:
            case ORDER_STATUSES.FINISHED:
                return [];
            default:
                return Object.values(ORDER_STATUSES);
        }
    };

    const getStatusLabel = (status) => {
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

    const getStatusColor = (status) => {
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

    const possibleStatuses = getNextPossibleStatuses();
    const isFinalState = possibleStatuses.length === 0;

    return (
        <Paper sx={{ p: 2 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <Box>
                    <Typography variant="subtitle1" gutterBottom>
                        Текущий статус:
                    </Typography>
                    <Chip
                        label={getStatusLabel(status)}
                        color={getStatusColor(status)}
                    />
                </Box>

                <Button
                    variant="contained"
                    color="primary"
                    endIcon={<ArrowDropDownIcon />}
                    onClick={handleClick}
                    disabled={isFinalState}
                >
                    Отметить как
                </Button>

                <Menu
                    anchorEl={anchorEl}
                    open={Boolean(anchorEl)}
                    onClose={handleClose}
                >
                    {possibleStatuses.map((status) => (
                        <MenuItem
                            key={status}
                            onClick={() => handleStatusSelect(status)}
                            sx={{
                                minWidth: 200,
                                '&:hover': {
                                    backgroundColor: theme => theme.palette[getStatusColor(status)].light
                                }
                            }}
                        >
                            <Chip
                                label={getStatusLabel(status)}
                                color={getStatusColor(status)}
                                size="small"
                                sx={{ mr: 1 }}
                            />
                            {getStatusLabel(status)}
                        </MenuItem>
                    ))}
                </Menu>
            </Box>

            <Dialog
                open={confirmDialogOpen}
                onClose={handleCancelConfirm}
            >
                <DialogTitle>Подтверждение изменения статуса</DialogTitle>
                <DialogContent>
                    <DialogContentText>
                        Вы уверены, что хотите изменить статус заказа на <Chip
                            label={selectedStatus ? getStatusLabel(selectedStatus) : ''}
                            color={selectedStatus ? getStatusColor(selectedStatus) : 'default'}
                            size="small"
                        />?
                    </DialogContentText>
                    <TextField
                        autoFocus
                        margin="dense"
                        id="comment"
                        label="Комментарий (необязательно)"
                        fullWidth
                        variant="outlined"
                        multiline
                        rows={3}
                        value={comment}
                        onChange={(e) => setComment(e.target.value)}
                    />
                </DialogContent>
                <DialogActions>
                    <Button onClick={handleCancelConfirm} color="error">
                        Отмена
                    </Button>
                    <Button onClick={handleConfirmStatusChange} color="secondary" variant="contained">
                        Подтвердить
                    </Button>
                </DialogActions>
            </Dialog>
        </Paper>
    );
};

export default OrderStatusChange;