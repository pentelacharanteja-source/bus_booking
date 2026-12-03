
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import Navbar from './components/Navbar.jsx';
import Footer from './components/Footer.jsx';
import { useAuth } from './context/AuthContext.jsx';

import Home from './pages/Home.jsx';
import SearchResults from './pages/SearchResults.jsx';
import SeatSelection from './pages/SeatSelection.jsx';
import PassengerDetails from './pages/PassengerDetails.jsx';
import Payment from './pages/Payment.jsx';
import BookingConfirmation from './pages/BookingConfirmation.jsx';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import MyBookings from './pages/MyBookings.jsx';
import Offers from './pages/Offers.jsx';
import TrackBus from './pages/TrackBus.jsx';
import Help from './pages/Help.jsx';

// NEW: Driver Dashboard
import DriverDashboard from './pages/DriverDashboard.jsx';

function RequireAuth({ children }) {
  const { user } = useAuth();
  const loc = useLocation();

  return user
    ? children
    : <Navigate to="/login" state={{ from: loc.pathname }} replace />;
}

export default function App() {
  return (
    <>
      <Navbar />

      <main className="container">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/search" element={<SearchResults />} />
          <Route path="/seats" element={<SeatSelection />} />

          <Route path="/passengers" element={<RequireAuth><PassengerDetails /></RequireAuth>} />
          <Route path="/payment" element={<RequireAuth><Payment /></RequireAuth>} />
          <Route path="/confirmation/:id" element={<RequireAuth><BookingConfirmation /></RequireAuth>} />
          <Route path="/bookings" element={<RequireAuth><MyBookings /></RequireAuth>} />

          <Route path="/offers" element={<Offers />} />
          <Route path="/track" element={<TrackBus />} />

          {/* NEW: Protected Driver Dashboard */}
          <Route
            path="/driver"
            element={
              <RequireAuth>
                <DriverDashboard />
              </RequireAuth>
            }
          />

          <Route path="/help" element={<Help />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          <Route
            path="*"
            element={
              <div className="empty">
                <h2>Page not found</h2>
                <a href="/">Go home</a>
              </div>
            }
          />
        </Routes>
      </main>

      <Footer />
    </>
  );
}
