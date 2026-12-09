import React from 'react';
import {
    Paper,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    IconButton,
    Typography,
    Box,
    TextField
} from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';

const OrderItemsList = ({ items, onRemoveItem, onUpdateQuantity }) => {
    const handleQuantityChange = (index, newValue) => {
        const quantity = Math.max(1, parseInt(newValue) || 1);
        onUpdateQuantity(index, quantity);
    };

    if (!items || items.length === 0) {
        return (
            <Paper sx={{ p: 3, textAlign: 'center' }}>
                <Typography variant="body1" color="text.secondary">
                    Нет позиций в заказе. Используйте поиск выше, чтобы добавить продукты в заказ.
                </Typography>
            </Paper>
        );
    }

    return (
        <TableContainer component={Paper}>
            <Table>
                <TableHead>
                    <TableRow>
                        <TableCell>Название</TableCell>
                        <TableCell>Размер</TableCell>
                        <TableCell>Начинка</TableCell>
                        <TableCell align="right">Цена</TableCell>
                        <TableCell align="center">Кол-во</TableCell>
                        <TableCell align="right">Сумма</TableCell>
                        <TableCell></TableCell>
                    </TableRow>
                </TableHead>
                <TableBody>
                    {items.map((item, index) => (
                        <TableRow key={index}>
                            <TableCell>{item.product ? item.product.title_ru : item.productName}</TableCell>
                            <TableCell>{item.size ? item.size.title_ru : item.sizeName}</TableCell>
                            <TableCell>{item.ingredient ? item.ingredient.title_ru : item.ingredientName}</TableCell>
                            <TableCell align="right">{item.cost.toFixed(2)}€</TableCell>
                            <TableCell align="center" width={100}>
                                <TextField
                                    type="number"
                                    value={item.quantity}
                                    onChange={(e) => handleQuantityChange(index, e.target.value)}
                                    inputProps={{ min: 1, style: { textAlign: 'center' } }}
                                    size="small"
                                    sx={{ width: 70 }}
                                />
                            </TableCell>
                            <TableCell align="right">
                                {(item.cost * item.quantity).toFixed(2)}€
                            </TableCell>
                            <TableCell>
                                <IconButton
                                    size="small"
                                    color="error"
                                    onClick={() => onRemoveItem(index)}
                                >
                                    <DeleteIcon fontSize="small" />
                                </IconButton>
                            </TableCell>
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
        </TableContainer>
    );
};

export default OrderItemsList;