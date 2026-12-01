import { useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Layout } from './components/Layout';
import { AdManager } from './components/ads/AdManager';
import { DemoModeProvider } from './context/DemoModeContext';
import { About } from './pages/About';
import { ArticleDetails } from './pages/ArticleDetails';
import { Blog } from './pages/Blog';
import { Category } from './pages/Category';
import { Contact } from './pages/Contact';
import { Home } from './pages/Home';
import { NotFound } from './pages/NotFound';
import { PrivacyPolicy } from './pages/PrivacyPolicy';
import { Search } from './pages/Search';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

export function App() {
  return (
    <ErrorBoundary>
      <DemoModeProvider>
        <AdManager>
          <BrowserRouter>
            <ScrollToTop />
            <Layout>
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/articles" element={<Blog />} />
                <Route path="/blog" element={<Navigate to="/articles" replace />} />
                <Route path="/article/:slug" element={<ArticleDetails />} />
                <Route path="/category/:slug" element={<Category />} />
                <Route path="/search" element={<Search />} />
                <Route path="/about" element={<About />} />
                <Route path="/contact" element={<Contact />} />
                <Route path="/privacy-policy" element={<PrivacyPolicy />} />
                <Route path="*" element={<NotFound />} />
              </Routes>
            </Layout>
          </BrowserRouter>
        </AdManager>
      </DemoModeProvider>
    </ErrorBoundary>
  );
}

export default App;
