import { useState } from 'react';
import { NavLink, Link, useNavigate } from 'react-router-dom';
import { Bus, Menu, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const { user, logout } = useAuth();
  const nav = useNavigate();
  const close = () => setOpen(false);
  return (
    <header className="nav"><div className="nav-in">
      <Link to="/" className="brand"><Bus /> Ride My Bus</Link>
      <button className="burger" aria-label="Menu" onClick={() => setOpen(!open)}>{open ? <X /> : <Menu />}</button>
      <nav className={`links ${open ? 'open' : ''}`} onClick={close}>
        <NavLink to="/" end>Home</NavLink><NavLink to="/search">Bus Tickets</NavLink><NavLink to="/offers">Offers</NavLink>
        <NavLink to="/track">Track Bus</NavLink><NavLink to="/help">Help</NavLink>
        {user ? (<><NavLink to="/bookings">My Bookings</NavLink><a href="#out" onClick={(e) => { e.preventDefault(); logout(); nav('/'); }}>Logout ({user.name.split(' ')[0]})</a></>)
          : <NavLink to="/login">Login / Sign Up</NavLink>}
      </nav>
    </div></header>
  );
}
