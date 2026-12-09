// Demo mode is compiled in only when REACT_APP_DEMO=true. With the flag off nothing in src/demo is used.
export const DEMO = process.env.REACT_APP_DEMO === 'true';
export const DEMO_IMG_BASE = `${process.env.PUBLIC_URL || '.'}/demo-img/`;

// Demo only: pick the German title where the original hard-codes `title_ru`.
export const demoTitle = (obj, lang, fallback) => (DEMO && lang === 'de' && obj && obj.title_de) || (obj && obj.title_ru) || fallback;
