import { BrowserRouter } from 'react-router-dom';
import { LanguageProvider } from './hooks/useLanguage';
import { AuthProvider } from './hooks/useAuth';
import { GeoDataProvider } from './hooks/useGeoData';
import { Layout } from './components/Layout';
import { AppRoutes } from './routes';
import { ScrollToTop } from './components/ScrollToTop';

export function App() {
  return (
    <BrowserRouter>
      <ScrollToTop />
      <LanguageProvider>
        <AuthProvider>
          <GeoDataProvider>
            <Layout>
              <AppRoutes />
            </Layout>
          </GeoDataProvider>
        </AuthProvider>
      </LanguageProvider>
    </BrowserRouter>
  );
}

export default App;
