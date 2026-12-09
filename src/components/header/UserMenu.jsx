import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import userLogo from '../../images/user.png';
import { useAuth } from '../../contexts/AuthContext';
import { useTranslation } from 'react-i18next';

function UserMenu() {
    const [isOpen, setIsOpen] = useState(false);
    const menuRef = useRef(null);
    const navigate = useNavigate();
    const { userRole, logout, isAuthenticated, openAuthModal } = useAuth();
    const { t } = useTranslation();

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (menuRef.current && !menuRef.current.contains(event.target)) {
                setIsOpen(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, []);

    const handleLogout = () => {
        logout();
        setIsOpen(false);
        navigate('/');
    };

    const toggleMenu = () => {
        setIsOpen(!isOpen);
    };

    const handleAuthAction = (type) => {
        setIsOpen(false);
        openAuthModal(type);
    };

    return (
        <div className="relative" ref={menuRef}>
            <button
                onClick={toggleMenu}
                className="focus:outline-none flex items-center justify-center"
                style={{ lineHeight: 0 }}
            >
                <img
                    src={userLogo}
                    alt="User"
                    className="w-6 h-6 object-contain"
                />
            </button>

            {isOpen && (
                <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg z-50 py-1">
                    {(!isAuthenticated || userRole === '3' || userRole === '4') && (
                        <>
                            <button
                                className="block w-full text-left px-4 py-2 text-beige-dark hover:bg-beige-light"
                                onClick={() => handleAuthAction('login')}
                                data-auth-type="login"
                            >
                                {t('auth.menu.login', 'Войти')}
                            </button>
                            <button
                                className="block w-full text-left px-4 py-2 text-beige-dark hover:bg-beige-light"
                                onClick={() => handleAuthAction('registration')}
                                data-auth-type="registration"
                            >
                                {t('auth.menu.register', 'Регистрация')}
                            </button>
                        </>
                    )}

                    {isAuthenticated && userRole === '1' && (
                        <>
                            <button
                                className="block w-full text-left px-4 py-2 text-beige-dark hover:bg-beige-light"
                                onClick={() => {
                                    setIsOpen(false);
                                    navigate('/admin');
                                }}
                            >
                                {t('auth.menu.adminPanel', 'Панель администратора')}
                            </button>
                            <button
                                onClick={handleLogout}
                                className="block w-full text-left px-4 py-2 text-beige-dark hover:bg-beige-light"
                            >
                                {t('auth.menu.signOut', 'Выйти')}
                            </button>
                        </>
                    )}

                    {isAuthenticated && userRole === '2' && (
                        <>
                            <button
                                className="block w-full text-left px-4 py-2 text-beige-dark hover:bg-beige-light"
                                onClick={() => {
                                    setIsOpen(false);
                                    navigate('/profile');
                                }}
                            >
                                {t('auth.menu.profile', 'Мой профиль')}
                            </button>
                            <button
                                onClick={handleLogout}
                                className="block w-full text-left px-4 py-2 text-beige-dark hover:bg-beige-light"
                            >
                                {t('auth.menu.signOut', 'Выйти')}
                            </button>
                        </>
                    )}
                </div>
            )}
        </div>
    );
}

export default UserMenu;