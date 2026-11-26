import { Link } from 'react-router-dom';
import { Phone, Mail } from 'lucide-react';
export default function Footer() {
  return (
    <footer className="footer"><div className="container grid">
      <div><h3 style={{ color: '#fff' }}>Ride My Bus</h3><p>Book bus tickets in minutes.</p></div>
      <div><Link to="/search">Bus Tickets</Link><Link to="/offers">Offers</Link><Link to="/track">Track Bus</Link></div>
      <div><Link to="/help">Help and FAQ</Link><Link to="/bookings">My Bookings</Link><Link to="/login">Login</Link></div>
      <div><p><Phone size={14} /> 1800-123-4567</p><p><Mail size={14} /> support@ridemybus.test</p></div>
    </div></footer>
  );
}
