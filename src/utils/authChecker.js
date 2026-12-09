const authChecker = {
    logAuthState: () => {
        console.group('Состояние аутентификации');
        try {
            const token = localStorage.getItem('token');

            const role = localStorage.getItem('role');

            let user = null;
            try {
                user = JSON.parse(localStorage.getItem('user'));
            } catch (e) {
            }

            const isAdmin = (user && user.role === 'Admin') ||
                (user && user.role_Id === 1) ||
                role === '1';

            return {
                isAuthenticated: !!token,
                role,
                user,
                isAdmin
            };
        } catch (error) {
            console.error('Ошибка при проверке аутентификации:', error);
            return {
                isAuthenticated: false,
                error: error.message
            };
        } finally {
            console.groupEnd();
        }
    },

    clearAuth: () => {
        localStorage.removeItem('token');
        localStorage.removeItem('role');
        localStorage.removeItem('user');
    },

    mockAdminLogin: () => {
        const adminData = {
            id: 1,
            login: 'admin',
            role_Id: 1,
            firstName: 'Admin',
            lastName: 'User'
        };

        localStorage.setItem('token', 'mock_admin_token');
        localStorage.setItem('role', '1');
        localStorage.setItem('user', JSON.stringify(adminData));

        authChecker.logAuthState();
    }
};

export default authChecker;