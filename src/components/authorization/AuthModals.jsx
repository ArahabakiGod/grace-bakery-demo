
import React, { useState, useEffect } from 'react';
import {
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Button,
    TextField,
    Typography,
    IconButton,
    Box,
    Alert
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import { useAuth } from '../../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { DEMO } from '../../demo/flag';
import CartMergeDialog from '../cart/CartMergeDialog';

const AuthModals = ({ open, type, onClose }) => {
    const navigate = useNavigate();
    const { login: authLogin, openAuthModal, cartId } = useAuth();
    const { t, i18n } = useTranslation();

    const [loginData, setLoginData] = useState({
        login: '',
        password: ''
    });
    const [loginError, setLoginError] = useState('');

    const [registrationData, setRegistrationData] = useState({
        login: '',
        password: '',
        confirmPassword: '',
        firstName: '',
        email: '',
        phone: ''
    });
    const [registrationError, setRegistrationError] = useState('');

    const [isMergeDialogOpen, setIsMergeDialogOpen] = useState(false);
    const [guestCartId, setGuestCartId] = useState(null);

    const handleLoginChange = (e) => {
        const { name, value } = e.target;
        setLoginData(prev => ({ ...prev, [name]: value }));
    };

    const handleRegistrationChange = (e) => {
        const { name, value } = e.target;
        setRegistrationData(prev => ({ ...prev, [name]: value }));
    };

    const handleLogin = () => doLogin(loginData);

    useEffect(() => {
        if (!DEMO) return undefined;
        const onDemoLogin = (e) => doLogin(e.detail);
        window.addEventListener('demo:login', onDemoLogin);
        return () => window.removeEventListener('demo:login', onDemoLogin);
    });

    const doLogin = async (creds) => {
        try {
            setLoginError('');
            const response = await fetch(`/api/user/login`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(creds)
            });

            if (response.ok) {
                let responseData;
                try {
                    responseData = await response.json();
                } catch {
                    setLoginError('Error: Invalid server response.');
                    return;
                }

                if (responseData?.token && responseData?.role_Id) {
                    let currentGuestCartId = cartId;
                    // Demo only: do not offer to merge an empty guest cart
                    if (DEMO && currentGuestCartId) {
                        const gc = await (await fetch('/api/me/cart')).json();
                        if (!gc.orderitems || gc.orderitems.length === 0) currentGuestCartId = null;
                    }

                    authLogin(responseData.token, responseData.role_Id.toString());

                    if (currentGuestCartId) {
                        setGuestCartId(currentGuestCartId);
                        onClose();
                        setIsMergeDialogOpen(true);
                    } else {
                        onClose();
                    }

                    if (responseData.role_Id === 1) {
                        navigate('/admin');
                    } else if (responseData.role_Id === 4) {
                        setLoginError('Access denied');
                    }
                } else {
                    setLoginError('Authentication error: Token not received');
                }
            } else if (response.status === 403) {
                setLoginError('Invalid login or password.');
            } else {
                setLoginError(`Server error: ${response.status}`);
            }
        } catch (error) {
            setLoginError(`Network error: ${error.message}`);
        }
    };

    const handleRegistration = async () => {
        if (registrationData.password !== registrationData.confirmPassword) {
            setRegistrationError('Passwords do not match');
            return;
        }

        const userData = {
            id: 0,
            role_Id: 2,
            login: registrationData.login,
            password: registrationData.password,
            firstName: registrationData.firstName,
            email: registrationData.email,
            phone: registrationData.phone,
            birthdate: 1,
            addresses: []
        };

        try {
            setRegistrationError('');
            const response = await fetch('/api/user/reg', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(userData)
            });

            let responseData;
            try {
                responseData = await response.json();
            } catch {
                responseData = null;
            }

            if (response.ok) {
                if (responseData?.token && responseData?.role_Id) {
                    let currentGuestCartId = cartId;
                    // Demo only: do not offer to merge an empty guest cart
                    if (DEMO && currentGuestCartId) {
                        const gc = await (await fetch('/api/me/cart')).json();
                        if (!gc.orderitems || gc.orderitems.length === 0) currentGuestCartId = null;
                    }

                    authLogin(responseData.token, responseData.role_Id.toString());

                    if (currentGuestCartId) {
                        setGuestCartId(currentGuestCartId);
                        onClose();
                        setIsMergeDialogOpen(true);
                    } else {
                        onClose();
                        alert('Account created successfully.');
                    }
                } else {
                    setRegistrationError('Authentication error: Token not received');
                }
            } else {
                const errorData = await response.text();
                setRegistrationError(`Registration failed: ${errorData || 'Server error'}`);
            }
        } catch (error) {
            setRegistrationError(`Network error: ${error.message}`);
        }
    };

    const switchAuthType = () => {
        const newType = type === 'login' ? 'registration' : 'login';
        openAuthModal(newType);
    };

    const handleCartMergeAction = (action) => {
        setIsMergeDialogOpen(false);

        if (action === 'merge' || action === 'replace') {
            alert(t('cart.mergeDialog.success', 'Корзина успешно обновлена'));
        }
    };

    return (
        <>
            <Dialog
                open={open && type === 'login'}
                onClose={onClose}
                maxWidth="xs"
                fullWidth
            >
                <DialogTitle>
                    {t('auth.login.title', 'Войти в аккаунт')}
                    <IconButton
                        aria-label="close"
                        onClick={onClose}
                        sx={{ position: 'absolute', right: 8, top: 8 }}
                    >
                        <CloseIcon />
                    </IconButton>
                </DialogTitle>
                <DialogContent>
                    <Box component="form" sx={{ mt: 1 }}>
                        <TextField
                            margin="normal"
                            required={false}
                            fullWidth
                            id="login"
                            label={t('auth.login.loginField', 'Логин')}
                            name="login"
                            autoComplete="login"
                            autoFocus
                            value={loginData.login}
                            onChange={handleLoginChange}
                        />
                        <TextField
                            margin="normal"
                            required={false}
                            fullWidth
                            name="password"
                            label={t('auth.login.passwordField', 'Пароль')}
                            type="password"
                            id="password"
                            autoComplete="current-password"
                            value={loginData.password}
                            onChange={handleLoginChange}
                        />
                        {loginError && (
                            <Alert severity="error" sx={{ mt: 2 }}>
                                {loginError}
                            </Alert>
                        )}
                    </Box>
                </DialogContent>
                <DialogActions sx={{ flexDirection: 'column', alignItems: 'stretch', px: 3, pb: 3 }}>
                    <Button
                        onClick={handleLogin}
                        variant="contained"
                        color="secondary"
                        fullWidth
                        sx={{ mb: 1 }}
                    >
                        {t('auth.login.submitButton', 'Войти')}
                    </Button>
                    <Typography variant="body2" align="center" sx={{ mt: 1 }}>
                        {t('auth.login.noAccountText', 'Еще нет аккаунта?')}{' '}
                        <Button
                            onClick={switchAuthType}
                            color="secondary"
                            sx={{ p: 0, minWidth: 'auto' }}
                        >
                            {t('auth.login.registerLink', 'Зарегистрироваться')}
                        </Button>
                    </Typography>
                </DialogActions>
            </Dialog>

            <Dialog
                open={open && type === 'registration'}
                onClose={onClose}
                maxWidth="sm"
                fullWidth
            >
                <DialogTitle>
                    {t('auth.register.title', 'Создание аккаунта')}
                    <IconButton
                        aria-label="close"
                        onClick={onClose}
                        sx={{ position: 'absolute', right: 8, top: 8 }}
                    >
                        <CloseIcon />
                    </IconButton>
                </DialogTitle>
                <DialogContent>
                    <Box component="form" sx={{ mt: 1 }}>
                        <Box sx={{ display: 'flex', gap: 2 }}>
                            <TextField
                                margin="normal"
                                required
                                fullWidth
                                id="login"
                                label={t('auth.register.loginField', 'Логин')}
                                name="login"
                                autoComplete="login"
                                autoFocus
                                value={registrationData.login}
                                onChange={handleRegistrationChange}
                            />
                            <TextField
                                margin="normal"
                                fullWidth
                                id="email"
                                label={t('auth.register.emailField', 'Email')}
                                name="email"
                                autoComplete="email"
                                value={registrationData.email}
                                onChange={handleRegistrationChange}
                            />
                        </Box>
                        <Box sx={{ display: 'flex', gap: 2 }}>
                            <TextField
                                margin="normal"
                                required
                                fullWidth
                                name="password"
                                label={t('auth.register.passwordField', 'Пароль')}
                                type="password"
                                id="password"
                                autoComplete="new-password"
                                value={registrationData.password}
                                onChange={handleRegistrationChange}
                            />
                            <TextField
                                margin="normal"
                                required
                                fullWidth
                                name="phone"
                                label={t('auth.register.phoneField', 'Номер телефона')}
                                id="phone"
                                autoComplete="tel"
                                value={registrationData.phone}
                                onChange={handleRegistrationChange}
                            />
                        </Box>
                        <Box sx={{ display: 'flex', gap: 2 }}>
                            <TextField
                                margin="normal"
                                required
                                fullWidth
                                name="confirmPassword"
                                label={t('auth.register.confirmPasswordField', 'Повторите пароль')}
                                type="password"
                                id="confirmPassword"
                                value={registrationData.confirmPassword}
                                onChange={handleRegistrationChange}
                            />
                            <TextField
                                margin="normal"
                                fullWidth
                                name="firstName"
                                label={t('auth.register.nameField', 'Имя')}
                                id="firstName"
                                autoComplete="name"
                                value={registrationData.firstName}
                                onChange={handleRegistrationChange}
                            />
                        </Box>
                        <Typography variant="caption" color="text.secondary" sx={{ mt: 2, display: 'block' }}>
                            {t('auth.register.requiredFieldsNote', '* - обязательные поля')}
                        </Typography>
                        {registrationError && (
                            <Alert severity="error" sx={{ mt: 2 }}>
                                {registrationError}
                            </Alert>
                        )}
                    </Box>
                </DialogContent>
                <DialogActions sx={{ flexDirection: 'column', alignItems: 'stretch', px: 3, pb: 3 }}>
                    <Button
                        onClick={handleRegistration}
                        variant="contained"
                        color="secondary"
                        fullWidth
                        sx={{ mb: 1 }}
                    >
                        {t('auth.register.submitButton', 'Создать аккаунт')}
                    </Button>
                    <Typography variant="body2" align="center" sx={{ mt: 1 }}>
                        {t('auth.register.haveAccountText', 'Уже есть аккаунт?')}{' '}
                        <Button
                            onClick={switchAuthType}
                            color="secondary"
                            sx={{ p: 0, minWidth: 'auto' }}
                        >
                            {t('auth.register.loginLink', 'Войти')}
                        </Button>
                    </Typography>
                </DialogActions>
            </Dialog>

            <CartMergeDialog
                open={isMergeDialogOpen}
                onClose={handleCartMergeAction}
                guestCartId={guestCartId}
            />
        </>
    );
};

export default AuthModals;