import './App.css';
import Footer from './components/footer/Footer'
import Header from './components/header/Header'
import Main from './components/Main'
import { createTheme, ThemeProvider } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import { AuthProvider } from './contexts/AuthContext';
import AuthModals from './components/authorization/AuthModals';
import { useAuth } from './contexts/AuthContext';
import { I18nextProvider } from 'react-i18next';
import i18n from './i18n';
import { DEMO } from './demo/flag';
import DemoBanner from './demo/DemoBanner';

const tailwindColors = {
  cream: {
    light: '#FFFFFF',
    main: '#FFFBEB',
    dark: '#E6C7B4',
  },
  beige: {
    light: '#C9A97F',
    main: '#A2845E',
    dark: '#9B7857',
  },
  red: {
    light: '#FFC1C1',
    main: '#FF746C',
    dark: '#E56767',
  },
  blue: {
    light: '#C1EFFF',
    main: '#8AD9FF',
    dark: '#67BCE5'
  }
};

const theme = createTheme({
  palette: {
    primary: tailwindColors.blue,
    secondary: tailwindColors.beige,
    error: tailwindColors.red,
    background: {
      default: tailwindColors.cream.light,
      paper: tailwindColors.cream.main,
    },
  },
  typography: {
    fontFamily: ['Poppins', 'sans-serif'].join(','),
  },
});

function AppContent() {
  const { authModalOpen, authModalType, closeAuthModal } = useAuth();

  return (
    <>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        {DEMO && <DemoBanner />}
        <Header />
        <Main />
        <Footer />
        <AuthModals
          open={authModalOpen}
          type={authModalType}
          onClose={closeAuthModal}
        />
      </ThemeProvider>
    </>
  );
}

function App() {
  return (
    <I18nextProvider i18n={i18n}>
      <AuthProvider>
        <AppContent />
      </AuthProvider>
    </I18nextProvider>
  );
}

export default App;