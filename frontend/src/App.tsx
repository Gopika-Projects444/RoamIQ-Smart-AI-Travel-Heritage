import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { AIChatWidget } from './components/AIChatWidget';
import { SplashIntro } from './components/SplashIntro';
import { PublicPortal } from './pages/PublicPortal';
import { TripPlannerPage } from './pages/TripPlannerPage';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { BookingPage } from './pages/BookingPage';
import { BookingHistoryPage } from './pages/BookingHistoryPage';
import { ContactPage } from './pages/ContactPage';
import { AdminLogin } from './pages/AdminLogin';
import { AdminDashboard } from './pages/AdminDashboard';

export function App() {
  return (
    <BrowserRouter>
      <SplashIntro />
      <Navbar />
      <Routes>
        <Route path="/" element={<PublicPortal />} />
        <Route path="/plan-trip" element={<TripPlannerPage />} />
        <Route path="/plan-trip/:shareCode" element={<TripPlannerPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/book" element={<BookingPage />} />
        <Route path="/my-bookings" element={<BookingHistoryPage />} />
        <Route path="/contact" element={<ContactPage />} />
        <Route path="/admin/login" element={<AdminLogin />} />
        <Route path="/admin" element={<AdminDashboard />} />
      </Routes>
      <Footer />
      <AIChatWidget />
    </BrowserRouter>
  );
}

export default App;
