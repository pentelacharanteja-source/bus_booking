
import { useState } from 'react';
import { NavLink, Link, useNavigate } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const { user, logout } = useAuth();
  const nav = useNavigate();

  const close = () => setOpen(false);

  // Get the user's name from Supabase
  const fullName =
    user?.user_metadata?.full_name ||
    user?.email ||
    'Account';

  const firstName = fullName.includes('@')
    ? fullName.split('@')[0]
    : fullName.trim().split(/\s+/)[0];

  const handleLogout = async (e) => {
    e.preventDefault();
    await logout();
    nav('/');
  };

  return (
    <header className="nav">
      <div className="nav-in">
        <Link to="/" className="brand" aria-label="Ride My Bus home">
          <img
            src="/logo.jpg"
            alt="Ride My Bus"
            className="brand-logo"
            loading="eager"
            decoding="sync"
          />
        </Link>

        <button
          className="burger"
          aria-label="Menu"
          onClick={() => setOpen(!open)}
        >
          {open ? <X /> : <Menu />}
        </button>

        <nav
          className={`links ${open ? 'open' : ''}`}
          onClick={close}
        >
          <NavLink to="/" end>Home</NavLink>
          <NavLink to="/search">Bus Tickets</NavLink>
          <NavLink to="/offers">Offers</NavLink>
          <NavLink to="/track">Track Bus</NavLink>
          <NavLink to="/help">Help</NavLink>

          {user ? (
            <>
              <NavLink to="/bookings">My Bookings</NavLink>
              <a href="#out" onClick={handleLogout}>
                Logout ({firstName})
              </a>
            </>
          ) : (
            <NavLink to="/login">Login / Sign Up</NavLink>
          )}
        </nav>
      </div>
    </header>
  );
}
