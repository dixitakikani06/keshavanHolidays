import { useEffect } from 'react';
import { Route, Routes, useLocation } from 'react-router';
import Footer from './components/Footer';
import Header from './components/Header';
import About from './pages/About';
import Contact from './pages/Contact';
import CustomTrip from './pages/CustomTrip';
import Home from './pages/Home';
import NotFound from './pages/NotFound';
import Services from './pages/Services';
import Tours from './pages/Tours';
import TripPage from './pages/TripPage';

function ScrollOnMove() {
  const { pathname, hash, key } = useLocation();
  useEffect(() => {
    const el = hash && document.getElementById(hash.slice(1));
    if (el) el.scrollIntoView(); else scrollTo({ top: 0, behavior: 'instant' });
  }, [pathname, hash, key]);
  return null;
}

export default function App() {
  return (
    <>
      <a className="skip" href="#content">Skip to content</a>
      <ScrollOnMove />
      <Header />
      <main id="content">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/tours" element={<Tours />} />
          <Route path="/trips/:slug" element={<TripPage />} />
          <Route path="/custom-trip" element={<CustomTrip />} />
          <Route path="/services" element={<Services />} />
          <Route path="/about" element={<About />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <Footer />
    </>
  );
}
