import React, { useMemo } from 'react';
import NavigationItem from './NavigationItem';
import { navItems } from '../../utils/constants';
import { useAuth } from '../../contexts/AuthContext';

function Navigation() {
    const { userRole, isAuthenticated } = useAuth();

    const visibleItems = useMemo(() => {
        return navItems.filter(item => {
            if (item.tKey === 'logIn' || item.tKey === 'registration') {
                return false;
            }

            if (item.tKey === 'adminPanel' && userRole !== '1') {
                return false;
            }

            if (item.tKey === 'profile' && (userRole !== '2')) {
                return false;
            }

            return true;
        });
    }, [userRole, isAuthenticated]);

    return (
        <nav className="mt-4">
            <div className="flex space-x-4 justify-center">
                {visibleItems.map((item) => (
                    <NavigationItem key={item.path} item={item} />
                ))}
            </div>
        </nav>
    );
}

export default Navigation;