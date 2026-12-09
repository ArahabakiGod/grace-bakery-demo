import React from 'react'
import AboutPreview from './AboutPreview'
import ProductsPreview from './ProductsPreview'
import { useTranslation } from 'react-i18next';
import { DEMO } from '../../demo/flag';
import { DemoHome } from '../../demo/DemoHome';

function StartPage() {
    const { t } = useTranslation();
    if (DEMO) return <DemoHome />;
    return (
        <div>
            <h1>{t('start.about.title')}</h1>
            <AboutPreview />
            <ProductsPreview />
        </div>
    )
}

export default StartPage