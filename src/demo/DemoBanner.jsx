import React from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';

// Fixed strip shown only in demo mode: disclaimer + one-click role switch (guest / customer / admin).
const DemoBanner = () => {
    const { userRole, isAuthenticated, logout } = useAuth();
    const navigate = useNavigate();
    const current = !isAuthenticated ? 'guest' : userRole === '1' ? 'admin' : 'customer';

    const signIn = (login) => {
        if (current !== 'guest') logout();
        window.dispatchEvent(new CustomEvent('demo:login', { detail: { login, password: 'demo' } }));
    };
    const guest = () => { logout(); navigate('/'); window.dispatchEvent(new Event('demo:cart')); };

    const btn = (key, label, onClick) => (
        <button key={key} onClick={onClick} disabled={current === key}
            style={{ marginLeft: 6, padding: '2px 10px', borderRadius: 12, border: '1px solid #A2845E', cursor: current === key ? 'default' : 'pointer',
                background: current === key ? '#A2845E' : '#fff', color: current === key ? '#fff' : '#7a5f3e', fontSize: 12 }}>
            {label}
        </button>
    );

    return (
        <div data-testid="demo-banner" style={{ position: 'sticky', top: 0, zIndex: 1000, background: '#FFF3CD', color: '#664d03', fontSize: 13,
            padding: '6px 12px', display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'center', gap: 4, borderBottom: '1px solid #ffe69c' }}>
            <strong>Demo mode</strong>&nbsp;— data is fictional, changes are not saved.
            <span style={{ marginLeft: 8 }}>Sign in as:</span>
            {btn('guest', 'Guest', guest)}
            {btn('customer', 'Customer', () => signIn('customer'))}
            {btn('admin', 'Admin', () => signIn('admin'))}
        </div>
    );
};

export default DemoBanner;
