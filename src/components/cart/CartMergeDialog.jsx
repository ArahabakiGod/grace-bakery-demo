import React, { useState } from 'react';
import {
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Button,
    Typography,
    Box,
    Card,
    CardContent,
    RadioGroup,
    FormControlLabel,
    Radio,
    Alert,
    CircularProgress
} from '@mui/material';
import MergeIcon from '@mui/icons-material/Merge';
import ReplaceIcon from '@mui/icons-material/SwapHoriz';
import DeleteIcon from '@mui/icons-material/Delete';
import { useTranslation } from 'react-i18next';
import { cartService } from '../../api/services/cartService';
import { useAuth } from '../../contexts/AuthContext';

const CartMergeDialog = ({ open, onClose, guestCartId }) => {
    const { t } = useTranslation();
    const { updateCartId } = useAuth();
    const [selectedAction, setSelectedAction] = useState('merge');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const handleActionChange = (event) => {
        setSelectedAction(event.target.value);
    };

    const handleConfirm = async () => {
        if (!guestCartId) {
            onClose('discard');
            return;
        }

        setLoading(true);
        setError(null);

        try {
            let result;

            switch (selectedAction) {
                case 'merge':
                    result = await cartService.mergeGuestCart(guestCartId);
                    break;
                case 'replace':
                    result = await cartService.replaceWithGuestCart(guestCartId);
                    break;
                case 'discard':
                default:
                    onClose('discard');
                    return;
            }

            if (result && result.id) {
                updateCartId(result.id);
            }

            onClose(selectedAction);
        } catch (err) {
            console.error('Error handling cart merge:', err);
            setError(err.message || 'Не удалось выполнить операцию с корзиной');
        } finally {
            setLoading(false);
        }
    };

    const handleCancel = () => {
        onClose('discard');
    };

    const actionOptions = [
        {
            value: 'merge',
            icon: <MergeIcon color="primary" />,
            title: t('cart.mergeDialog.mergeOption', 'Объединить корзины'),
            description: t('cart.mergeDialog.mergeDescription', 'Добавить товары из гостевой корзины в вашу текущую корзину.')
        },
        {
            value: 'replace',
            icon: <ReplaceIcon color="warning" />,
            title: t('cart.mergeDialog.replaceOption', 'Заменить корзину'),
            description: t('cart.mergeDialog.replaceDescription', 'Заменить вашу текущую корзину товарами из гостевой корзины.')
        },
        {
            value: 'discard',
            icon: <DeleteIcon color="error" />,
            title: t('cart.mergeDialog.discardOption', 'Отказаться от гостевой корзины'),
            description: t('cart.mergeDialog.discardDescription', 'Сохранить только вашу текущую корзину и удалить гостевую корзину.')
        }
    ];

    return (
        <Dialog
            open={open}
            onClose={handleCancel}
            maxWidth="md"
            fullWidth
        >
            <DialogTitle>
                {t('cart.mergeDialog.title', 'Управление корзинами')}
            </DialogTitle>

            <DialogContent>
                <Typography variant="body1" gutterBottom>
                    {t('cart.mergeDialog.description', 'У вас уже есть товары в корзине. Что вы хотите сделать с корзиной, которую вы использовали до входа в систему?')}
                </Typography>

                {error && (
                    <Alert severity="error" sx={{ mb: 2 }}>
                        {error}
                    </Alert>
                )}

                <RadioGroup
                    value={selectedAction}
                    onChange={handleActionChange}
                    sx={{ mt: 2 }}
                >
                    {actionOptions.map((option) => (
                        <Box key={option.value} sx={{ mb: 2 }}>
                            <Card
                                variant="outlined"
                                sx={{
                                    cursor: 'pointer',
                                    borderColor: selectedAction === option.value ? 'primary.main' : 'grey.300',
                                    backgroundColor: selectedAction === option.value ? 'primary.50' : 'inherit'
                                }}
                                onClick={() => setSelectedAction(option.value)}
                            >
                                <CardContent>
                                    <Box sx={{ display: 'flex', alignItems: 'flex-start' }}>
                                        <FormControlLabel
                                            value={option.value}
                                            control={<Radio />}
                                            label=""
                                            sx={{ mr: 1, mt: -1 }}
                                        />
                                        <Box sx={{ mr: 2, mt: 0.5 }}>
                                            {option.icon}
                                        </Box>
                                        <Box sx={{ flex: 1 }}>
                                            <Typography variant="h6" gutterBottom>
                                                {option.title}
                                            </Typography>
                                            <Typography variant="body2" color="text.secondary">
                                                {option.description}
                                            </Typography>
                                        </Box>
                                    </Box>
                                </CardContent>
                            </Card>
                        </Box>
                    ))}
                </RadioGroup>
            </DialogContent>

            <DialogActions>
                <Button
                    onClick={handleCancel}
                    disabled={loading}
                    color="inherit"
                >
                    {t('demo.cancel', 'Отмена')}
                </Button>
                <Button
                    onClick={handleConfirm}
                    disabled={loading}
                    variant="contained"
                    color="primary"
                >
                    {loading ? (
                        <CircularProgress size={24} color="inherit" />
                    ) : (
                        selectedAction === 'merge' ? t('cart.mergeDialog.merge', 'Объединить') :
                            selectedAction === 'replace' ? t('cart.mergeDialog.replace', 'Заменить') :
                                t('cart.mergeDialog.discard', 'Отказаться')
                    )}
                </Button>
            </DialogActions>
        </Dialog>
    );
};

export default CartMergeDialog;