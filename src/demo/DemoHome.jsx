import React, { useEffect, useState } from 'react';
import { Button, Typography } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { productService } from '../api/services';
import { IMAGE_BASE } from '../utils/imageUtils';

// Demo-only start page: hero + featured products + how it works.
export const DemoHome = () => {
    const { t, i18n } = useTranslation();
    const navigate = useNavigate();
    const de = i18n.language === 'de';
    const [items, setItems] = useState([]);
    useEffect(() => { productService.getFeatured().then(setItems).catch(() => setItems([])); }, []);
    const steps = [1, 2, 3];

    return (
        <div className="max-w-screen-xl mx-auto p-4">
            <section className="rounded-2xl bg-cream-main text-center px-6 py-12 mb-10" style={{ background: 'linear-gradient(135deg,#FFFBEB,#FDE8D8)' }}>
                <Typography variant="h3" className="text-beige-dark" sx={{ fontSize: { xs: '1.9rem', md: '3rem' } }}>{t('demo.heroTitle')}</Typography>
                <Typography variant="h6" className="mt-4 mb-6" sx={{ maxWidth: 720, mx: 'auto', fontWeight: 400 }}>{t('demo.heroText')}</Typography>
                <Button variant="contained" color="primary" size="large" onClick={() => navigate('/catalog')}>{t('demo.toCatalog')}</Button>
            </section>

            <Typography variant="h5" className="text-beige mb-4" gutterBottom>{t('demo.popular')}</Typography>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
                {items.map((p) => {
                    const min = Math.min(...p.sizeprices.map((s) => s.price));
                    return (
                        <div key={p.id} onClick={() => navigate(`/product/${p.id}`)} role="button" tabIndex={0}
                            className="bg-white rounded-lg shadow hover:shadow-md cursor-pointer overflow-hidden transition">
                            <img src={`${IMAGE_BASE}${p.image[0].image}`} alt={de ? p.title_de : p.title_ru} className="w-full object-cover" style={{ height: 180 }} />
                            <div className="p-3">
                                <Typography variant="subtitle1" className="text-beige-dark">{de ? p.title_de : p.title_ru}</Typography>
                                <Typography variant="body2" className="text-gray-600">{t('demo.from')} {min}€</Typography>
                            </div>
                        </div>
                    );
                })}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                {steps.map((n) => (
                    <div key={n} className="rounded-lg p-5 bg-cream-main" style={{ background: '#FFFBEB' }}>
                        <Typography variant="h6" className="text-beige">{n}. {t(`demo.step${n}`)}</Typography>
                        <Typography variant="body2" className="mt-2">{t(`demo.step${n}t`)}</Typography>
                    </div>
                ))}
            </div>
        </div>
    );
};

export const DemoAbout = () => {
    const { t } = useTranslation();
    return (
        <div className="max-w-screen-md mx-auto p-6">
            <Typography variant="h4" className="text-beige-dark" gutterBottom>{t('demo.aboutTitle')}</Typography>
            {[1, 2, 3].map((n) => <Typography key={n} paragraph>{t(`demo.about${n}`)}</Typography>)}
        </div>
    );
};

export const DemoFooter = () => {
    const { t } = useTranslation();
    return <footer className="clear-both bg-beige text-cream-light p-6 text-center text-sm">{t('demo.footer')}</footer>;
};
